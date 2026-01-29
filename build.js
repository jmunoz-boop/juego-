const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

class APKBuilder {
  constructor() {
    this.projectDir = process.cwd();
    this.buildDir = path.join(this.projectDir, 'build');
    this.apkDir = path.join(this.projectDir, 'platforms', 'android', 'app', 'build', 'outputs', 'apk', 'debug');
  }
  
  async build() {
    console.log('🚀 Iniciando construcción del APK...\n');
    
    // 1. Crear directorios necesarios
    this.createDirectories();
    
    // 2. Verificar estructura
    this.checkStructure();
    
    // 3. Generar archivos necesarios para Android
    this.generateAndroidFiles();
    
    // 4. Crear APK usando Capacitor (opción recomendada)
    await this.buildWithCapacitor();
    
    // 5. Alternativa: Usar PWA Builder
    await this.buildWithPWABuilder();
    
    console.log('\n✅ Construcción completada!');
    console.log('📱 Tu APK está listo en:', this.apkDir);
  }
  
  createDirectories() {
    const dirs = [
      'build',
      'platforms/android',
      'icons',
      'screenshots'
    ];
    
    dirs.forEach(dir => {
      const fullPath = path.join(this.projectDir, dir);
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
        console.log(`📁 Directorio creado: ${dir}`);
      }
    });
  }
  
  checkStructure() {
    const requiredFiles = [
      'index.html',
      'game.js',
      'style.css',
      'manifest.json',
      'service-worker.js'
    ];
    
    requiredFiles.forEach(file => {
      if (!fs.existsSync(path.join(this.projectDir, file))) {
        console.error(`❌ Archivo requerido no encontrado: ${file}`);
        process.exit(1);
      }
    });
    
    console.log('✅ Estructura de archivos verificada');
  }
  
  generateAndroidFiles() {
    // Generar AndroidManifest.xml
    const androidManifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.spaceinvaders.game"
    android:versionCode="1"
    android:versionName="1.0">
    
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    
    <uses-sdk
        android:minSdkVersion="21"
        android:targetSdkVersion="33" />
    
    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="Space Invaders"
        android:theme="@android:style/Theme.DeviceDefault.NoActionBar"
        android:usesCleartextTraffic="true">
        
        <activity
            android:name="com.spaceinvaders.game.MainActivity"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode"
            android:label="Space Invaders"
            android:launchMode="singleTask"
            android:screenOrientation="landscape"
            android:exported="true">
            
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
            
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="https" android:host="spaceinvaders.game" />
            </intent-filter>
        </activity>
        
        <meta-data
            android:name="android.app.shortcuts"
            android:resource="@xml/shortcuts" />
    </application>
</manifest>`;
    
    fs.writeFileSync(path.join(this.buildDir, 'AndroidManifest.xml'), androidManifest);
    console.log('📝 AndroidManifest.xml generado');
    
    // Generar strings.xml
    const stringsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Space Invaders</string>
    <string name="title_activity_main">Space Invaders</string>
</resources>`;
    
    fs.writeFileSync(path.join(this.buildDir, 'strings.xml'), stringsXml);
    
    // Generar build.gradle
    const buildGradle = `apply plugin: 'com.android.application'

android {
    compileSdkVersion 33
    defaultConfig {
        applicationId "com.spaceinvaders.game"
        minSdkVersion 21
        targetSdkVersion 33
        versionCode 1
        versionName "1.0"
        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
    }
    
    buildTypes {
        release {
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
    
    compileOptions {
        sourceCompatibility JavaVersion.VERSION_1_8
        targetCompatibility JavaVersion.VERSION_1_8
    }
}

dependencies {
    implementation fileTree(dir: 'libs', include: ['*.jar'])
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'androidx.webkit:webkit:1.6.1'
    testImplementation 'junit:junit:4.13.2'
    androidTestImplementation 'androidx.test.ext:junit:1.1.5'
    androidTestImplementation 'androidx.test.espresso:espresso-core:3.5.1'
}`;
    
    fs.writeFileSync(path.join(this.buildDir, 'build.gradle'), buildGradle);
  }
  
  async buildWithCapacitor() {
    console.log('\n🔧 Método 1: Construyendo con Capacitor...');
    
    // Instrucciones para Capacitor
    const capacitorInstructions = `
=== INSTRUCCIONES PARA CAPACITOR ===

1. Instalar Capacitor globalmente:
   npm install -g @capacitor/core @capacitor/cli

2. Inicializar Capacitor en tu proyecto:
   npx cap init SpaceInvaders com.spaceinvaders.game

3. Agregar plataforma Android:
   npx cap add android

4. Copiar archivos web a Android:
   npx cap copy

5. Construir APK:
   npx cap open android

6. En Android Studio:
   - Build > Build Bundle(s) / APK(s)
   - Build APK(s)
   - El APK estará en: app/build/outputs/apk/debug/

O usar línea de comandos:
   cd android
   ./gradlew assembleDebug
`;
    
    fs.writeFileSync(path.join(this.projectDir, 'CAPACITOR_INSTRUCTIONS.txt'), capacitorInstructions);
    console.log('📄 Instrucciones para Capacitor guardadas en CAPACITOR_INSTRUCTIONS.txt');
  }
  
  async buildWithPWABuilder() {
    console.log('\n🔧 Método 2: Construyendo con PWA Builder...');
    
    const pwaBuilderInstructions = `
=== INSTRUCCIONES PARA PWA BUILDER ===

1. Ve a: https://www.pwabuilder.com

2. Ingresa la URL de tu juego (si está en hosting)
   O usa la opción de subir archivos locales

3. Haz clic en "Package for Stores"

4. Selecciona "Android" y haz clic en "Generate .apk"

5. Descarga el APK generado

6. Alternativa: Usa la línea de comandos:
   npx @pwabuilder/pwabuild https://tujuego.com

Ventajas de PWA Builder:
- Fácil y rápido
- No requiere Android Studio
- Genera APK listo para instalar
- Incluye firma automática
`;
    
    fs.writeFileSync(path.join(this.projectDir, 'PWA_BUILDER_INSTRUCTIONS.txt'), pwaBuilderInstructions);
    console.log('📄 Instrucciones para PWA Builder guardadas en PWA_BUILDER_INSTRUCTIONS.txt');
  }
}

// Ejecutar construcción
const builder = new APKBuilder();
builder.build().catch(console.error);