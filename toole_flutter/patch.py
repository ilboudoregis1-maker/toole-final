import re,os
p="android/app/build.gradle.kts"
if os.path.exists(p):
    s=open(p).read()
    s=re.sub(r'applicationId\s*=\s*"[^"]*"','applicationId = "com.cns.tooole.flutter"',s)
    s+="""
android {
    signingConfigs {
        create("release") {
            storeFile = file(System.getenv("HOME") + "/cns.keystore")
            storePassword = System.getenv("KEY_PASS")
            keyAlias = System.getenv("KEY_ALIAS")
            keyPassword = System.getenv("KEY_PASS")
        }
    }
    buildTypes {
        getByName("release") {
            signingConfig = signingConfigs.getByName("release")
        }
    }
}
"""
else:
    p="android/app/build.gradle"
    s=open(p).read()
    s=re.sub(r'applicationId\s*=?\s*"[^"]*"','applicationId "com.cns.tooole.flutter"',s)
    s+="""
android {
    signingConfigs {
        release {
            storeFile file(System.getenv("HOME") + "/cns.keystore")
            storePassword System.getenv("KEY_PASS")
            keyAlias System.getenv("KEY_ALIAS")
            keyPassword System.getenv("KEY_PASS")
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
        }
    }
}
"""
open(p,"w").write(s)
print("patch OK",p)

import shutil,glob
m="android/app/src/main/AndroidManifest.xml"
x=open(m,encoding="utf-8").read()
if "android.permission.INTERNET" not in x:
    x=x.replace("<application",'<uses-permission android:name="android.permission.INTERNET"/>\n    <application',1)
x=re.sub(r'android:label="[^"]*"','android:label="TÕÕLé Flutter"',x,count=1)
open(m,"w",encoding="utf-8").write(x)
print("manifeste: internet + nom OK")
src="../android/app/src/main/res"; dst="android/app/src/main/res"
n=0
for d in glob.glob(src+"/mipmap-*")+glob.glob(src+"/drawable*"):
    for f in glob.glob(d+"/ic_launcher*"):
        t=dst+"/"+d.split("/")[-1]; os.makedirs(t,exist_ok=True)
        shutil.copy(f,t); n+=1
bg=src+"/values/ic_launcher_background.xml"
if os.path.exists(bg):
    os.makedirs(dst+"/values",exist_ok=True); shutil.copy(bg,dst+"/values/"); n+=1
print("icone copiee:",n,"fichiers")
