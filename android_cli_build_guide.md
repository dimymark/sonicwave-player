# Guia Profissional: Build Android via CLI (Sem Android Studio)

Este guia fornece uma solução completa para compilar, empacotar e assinar aplicativos Android utilizando exclusivamente ferramentas de linha de comando. Esta abordagem é ideal para servidores de CI/CD ou desenvolvedores que preferem um ambiente minimalista.

---

## 1. Requisitos de Instalação

Para um build funcional, você precisará dos seguintes componentes instalados no seu Windows:

### A. Java Development Kit (JDK) 17
O Gradle requer o JDK para ser executado.
- **Instalação**: `winget install Microsoft.OpenJDK.17`
- **Verificação**: `java -version`

### B. Android Command Line Tools
Substitui a necessidade do Android Studio completo.
- **Download**: Baixe o pacote "Command line tools only" no final da página de downloads do Android.
- **Estruturação**: Você deve extrair o conteúdo para uma pasta organizada da seguinte forma:
  `C:\Android\cmdline-tools\latest\bin`
  *(Dica: A pasta `latest` é necessária para que o `sdkmanager` funcione corretamente).*

### C. Componentes do SDK
Após instalar os "Command line tools", instale os pacotes necessários:
```bash
sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0"
```

---

## 2. Configuração de Variáveis de Ambiente

Assegure que as seguintes variáveis estejam configuradas no seu sistema:

| Variável | Valor Exemplo |
| :--- | :--- |
| **JAVA_HOME** | `C:\Program Files\Microsoft\jdk-17.x.x` |
| **ANDROID_HOME** | `C:\Android` |
| **PATH** | Adicionar `%ANDROID_HOME%\platform-tools` e `%ANDROID_HOME%\cmdline-tools\latest\bin` |

---

## 3. Fluxo de Trabalho de Compilação

Siga estes passos na pasta raiz do seu projeto Capacitor:

### Passo 1: Preparação do Web Asset
```bash
npm run build
npx cap sync android
```

### Passo 2: Compilação via Gradle
O Gradle Wrapper (`gradlew`) baixa a versão correta do Gradle automaticamente.
```bash
cd android
./gradlew assembleRelease
```
*O APK não assinado será gerado em: `app\build\outputs\apk\release\app-release-unsigned.apk`*

---

## 4. Assinatura do Aplicativo

Para publicar ou instalar o app em dispositivos físicos, ele deve estar assinado.

### Criar Keystore (Apenas uma vez)
```bash
keytool -genkey -v -keystore my-release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias my-alias
```

### Assinar o APK
Use o `apksigner` localizado nos `build-tools`:
```bash
apksigner sign --ks my-release-key.jks --out app-release.apk app-release-unsigned.apk
```

---

## 5. Otimização e Debug

### Debug via CLI
Para visualizar logs em tempo real do dispositivo conectado:
```bash
adb logcat *:S Capacitor:V Capacitor/Console:V
```

### Otimização (ProGuard)
Edite o arquivo `android/app/build.gradle` para habilitar a redução de recursos e minificação:
```gradle
buildTypes {
    release {
        minifyEnabled true
        shrinkResources true
        proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
    }
}
```

---

> [!TIP]
> Utilize o script de automação `build-android.ps1` que criei na raiz do projeto para realizar todos os passos acima com um único comando.
