import re,os
p="android/app/build.gradle.kts"
if os.path.exists(p):
    s=open(p).read()
    s=re.sub(r'applicationId\s*=\s*"[^"]*"','applicationId = "com.cns.tooole"',s)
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
    s=re.sub(r'applicationId\s*=?\s*"[^"]*"','applicationId "com.cns.tooole"',s)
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
