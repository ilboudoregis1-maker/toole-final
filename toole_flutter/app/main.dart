import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

const kUrl = 'https://jbjeqxubpqqypysfsubd.supabase.co';
const kKey = 'sb_publishable_bYKnve2bIrsZu1XG_g-syw_8CnA8qPR';
const kBlue = Color(0xFF1F7BFF);

String ph2e(String v) {
  var d = v.replaceAll(RegExp(r'[^0-9]'), '');
  if (d.length == 8) d = '226$d';
  if (d.length < 8) throw 'Numéro invalide';
  return '$d@phone.tooole.app';
}

class Api {
  static String? token;
  static String? uid;

  static Future<void> load() async {
    final p = await SharedPreferences.getInstance();
    token = p.getString('t');
    uid = p.getString('u');
  }

  static Map<String, String> get headers => {
        'apikey': kKey,
        'Authorization': 'Bearer ${token ?? kKey}',
        'Content-Type': 'application/json',
      };

  static Future<String?> login(String email, String pw) async {
    try {
      final r = await http.post(
        Uri.parse('$kUrl/auth/v1/token?grant_type=password'),
        headers: {'apikey': kKey, 'Content-Type': 'application/json'},
        body: jsonEncode({'email': email, 'password': pw}),
      );
      final d = jsonDecode(r.body);
      if (r.statusCode != 200) {
        return (d['error_description'] ?? d['msg'] ?? 'Connexion impossible').toString();
      }
      token = d['access_token'] as String;
      uid = d['user']['id'] as String;
      final p = await SharedPreferences.getInstance();
      await p.setString('t', token!);
      await p.setString('u', uid!);
      return null;
    } catch (e) {
      return 'Pas de connexion';
    }
  }

  static Future<void> logout() async {
    final p = await SharedPreferences.getInstance();
    await p.clear();
    token = null;
    uid = null;
  }

  static Future<List<Map<String, dynamic>>> get(String path) async {
    final r = await http.get(Uri.parse('$kUrl/rest/v1/$path'), headers: headers);
    if (r.statusCode == 401) throw 'session';
    final d = jsonDecode(utf8.decode(r.bodyBytes));
    if (d is! List) return [];
    return d.map((e) => Map<String, dynamic>.from(e as Map)).toList();
  }
}

class Chat {
  final String id;
  final String name;
  final String last;
  final DateTime at;
  final int unread;
  Chat(this.id, this.name, this.last, this.at, this.unread);
}

String preview(String b) {
  if (b.startsWith('E1.') || b.startsWith('G1.')) return '🔒 Message chiffré';
  if (b.startsWith('[[wall]]')) return 'Fond de conversation modifié';
  return b;
}

String fmt(DateTime t) {
  final n = DateTime.now();
  final l = t.toLocal();
  if (l.year == n.year && l.month == n.month && l.day == n.day) {
    return '${l.hour.toString().padLeft(2, '0')}:${l.minute.toString().padLeft(2, '0')}';
  }
  return '${l.day.toString().padLeft(2, '0')}/${l.month.toString().padLeft(2, '0')}';
}

Future<List<Chat>> loadChats() async {
  final me = Api.uid!;
  final rows = await Api.get(
      'messages?select=sender,receiver,body,created_at,read_at&or=(sender.eq.$me,receiver.eq.$me)&order=created_at.desc&limit=500');
  final last = <String, Map<String, dynamic>>{};
  final unread = <String, int>{};
  for (final m in rows) {
    final peer = (m['sender'] == me ? m['receiver'] : m['sender']) as String?;
    if (peer == null) continue;
    last.putIfAbsent(peer, () => m);
    if (m['receiver'] == me && m['read_at'] == null) {
      unread[peer] = (unread[peer] ?? 0) + 1;
    }
  }
  if (last.isEmpty) return [];
  final pr = await Api.get('profiles?select=id,pseudo&id=in.(${last.keys.join(',')})');
  final names = <String, String>{
    for (final p in pr) p['id'] as String: (p['pseudo'] ?? 'Contact').toString()
  };
  return last.entries.map((e) {
    final m = e.value;
    return Chat(
      e.key,
      names[e.key] ?? 'Contact',
      preview((m['body'] ?? '').toString()),
      DateTime.tryParse((m['created_at'] ?? '').toString()) ?? DateTime.now(),
      unread[e.key] ?? 0,
    );
  }).toList();
}

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Api.load();
  runApp(const TooleApp());
}

class TooleApp extends StatefulWidget {
  const TooleApp({super.key});
  @override
  State<TooleApp> createState() => _TooleAppState();
}

class _TooleAppState extends State<TooleApp> {
  bool logged = Api.token != null;
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'TÕÕLé',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(useMaterial3: true, colorSchemeSeed: kBlue, scaffoldBackgroundColor: Colors.white),
      home: logged
          ? Home(onLogout: () async {
              await Api.logout();
              setState(() => logged = false);
            })
          : Login(onOk: () => setState(() => logged = true)),
    );
  }
}

class Login extends StatefulWidget {
  final VoidCallback onOk;
  const Login({super.key, required this.onOk});
  @override
  State<Login> createState() => _LoginState();
}

class _LoginState extends State<Login> {
  final e = TextEditingController();
  final p = TextEditingController();
  String? err;
  bool busy = false;

  Future<void> go() async {
    setState(() {
      busy = true;
      err = null;
    });
    String mail;
    try {
      mail = ph2e(e.text);
    } catch (_) {
      setState(() {
        err = 'Numéro invalide';
        busy = false;
      });
      return;
    }
    final r = await Api.login(mail, p.text);
    if (!mounted) return;
    if (r == null) {
      widget.onOk();
    } else {
      setState(() {
        err = r;
        busy = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
            const Text('TÕÕLé', style: TextStyle(fontSize: 40, fontWeight: FontWeight.w900, color: kBlue)),
            const Text('Toujours plus proche de vous', style: TextStyle(color: Colors.black54)),
            const SizedBox(height: 32),
            TextField(controller: e, keyboardType: TextInputType.phone, decoration: const InputDecoration(labelText: 'Numéro de téléphone', border: OutlineInputBorder())),
            const SizedBox(height: 12),
            TextField(controller: p, obscureText: true, decoration: const InputDecoration(labelText: 'Mot de passe', border: OutlineInputBorder())),
            if (err != null) Padding(padding: const EdgeInsets.only(top: 10), child: Text(err!, style: const TextStyle(color: Colors.red))),
            const SizedBox(height: 18),
            SizedBox(width: double.infinity, height: 50, child: FilledButton(onPressed: busy ? null : go, child: Text(busy ? '…' : 'Se connecter'))),
          ]),
        ),
      ),
    );
  }
}

class Home extends StatefulWidget {
  final VoidCallback onLogout;
  const Home({super.key, required this.onLogout});
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  int tab = 0;
  @override
  Widget build(BuildContext context) {
    final soon = const Center(child: Text('Bientôt disponible', style: TextStyle(color: Colors.black54, fontSize: 16)));
    return Scaffold(
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        title: const Text('TÕÕLé', style: TextStyle(fontWeight: FontWeight.w900, color: kBlue, fontSize: 26)),
        actions: [IconButton(onPressed: widget.onLogout, icon: const Icon(Icons.logout))],
      ),
      body: IndexedStack(index: tab, children: [
        ChatsScreen(onLogout: widget.onLogout),
        soon, soon, soon, soon,
      ]),
      bottomNavigationBar: NavigationBar(
        selectedIndex: tab,
        onDestinationSelected: (i) => setState(() => tab = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.chat_bubble_outline), label: 'Discussions'),
          NavigationDestination(icon: Icon(Icons.people_outline), label: 'Contacts'),
          NavigationDestination(icon: Icon(Icons.hub_outlined), label: 'Communautés'),
          NavigationDestination(icon: Icon(Icons.play_circle_outline), label: 'Divertissement'),
          NavigationDestination(icon: Icon(Icons.storefront_outlined), label: 'Boutique'),
        ],
      ),
    );
  }
}

class ChatsScreen extends StatefulWidget {
  final VoidCallback onLogout;
  const ChatsScreen({super.key, required this.onLogout});
  @override
  State<ChatsScreen> createState() => _ChatsScreenState();
}

class _ChatsScreenState extends State<ChatsScreen> {
  List<Chat>? chats;
  String? err;

  @override
  void initState() {
    super.initState();
    load();
  }

  Future<void> load() async {
    try {
      final c = await loadChats();
      if (mounted) setState(() {
        chats = c;
        err = null;
      });
    } catch (e) {
      if (e == 'session') {
        widget.onLogout();
        return;
      }
      if (mounted) setState(() => err = 'Impossible de charger');
    }
  }

  @override
  Widget build(BuildContext context) {
    if (chats == null && err == null) return const Center(child: CircularProgressIndicator());
    if (chats == null) return Center(child: TextButton(onPressed: load, child: Text('$err · Réessayer')));
    if (chats!.isEmpty) return const Center(child: Text('Aucune discussion', style: TextStyle(color: Colors.black54)));
    return RefreshIndicator(
      onRefresh: load,
      child: ListView.builder(
        itemCount: chats!.length,
        itemBuilder: (_, i) {
          final c = chats![i];
          final ini = c.name.isEmpty ? '?' : c.name.substring(0, c.name.length < 2 ? c.name.length : 2).toUpperCase();
          return ListTile(
            contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
            leading: Container(
              width: 50,
              height: 50,
              alignment: Alignment.center,
              decoration: const BoxDecoration(shape: BoxShape.circle, gradient: LinearGradient(colors: [Color(0xFF2563EB), Color(0xFF0EA5E9)])),
              child: Text(ini, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800)),
            ),
            title: Text(c.name, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 17)),
            subtitle: Text(c.last, maxLines: 1, overflow: TextOverflow.ellipsis),
            trailing: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.end, children: [
              Text(fmt(c.at), style: const TextStyle(fontSize: 12, color: Colors.black54)),
              if (c.unread > 0)
                Container(
                  margin: const EdgeInsets.only(top: 4),
                  padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                  decoration: BoxDecoration(color: kBlue, borderRadius: BorderRadius.circular(10)),
                  child: Text('${c.unread}', style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w700)),
                ),
            ]),
          );
        },
      ),
    );
  }
}
