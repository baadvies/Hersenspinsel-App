# Hersenspinsel App

Een simpele Android-app om je hersenspinsels (to-do's, ideeën, etc.) in te spreken en automatisch naar je e-mail te verzenden.

## Features

- **Spraakopname**: Druk op de grote opnameknop om je gedachten in te spreken
- **Speech-to-text**: Automatische transcriptie van je gesproken tekst (Nederlands)
- **E-mail verzending**: Stuur je hersenspinsels direct naar je eigen e-mailadres
- **Eenvoudige interface**: Donker thema, intuïtief te gebruiken

## Installatie

### Vereisten

- Node.js >= 18
- React Native CLI
- Android Studio met Android SDK
- JDK 17

### Stappen

1. Clone de repository:
```bash
git clone <repo-url>
cd Hersenspinsel-App
```

2. Installeer dependencies:
```bash
npm install
```

3. Start de Metro bundler:
```bash
npm start
```

4. Bouw en run de app:
```bash
npm run android
```

## Gebruik

1. Open de app
2. Ga naar Instellingen (tandwiel icoon) en stel je e-mailadres in
3. Druk op de opnameknop om je hersenspinsel in te spreken
4. Druk nogmaals om te stoppen
5. Bekijk de transcriptie en druk op "Verzend naar e-mail"

## Permissies

De app vraagt om de volgende permissies:
- **Microfoon**: Voor het opnemen van spraak
- **Internet**: Voor spraakherkenning services

## Technologie

- React Native 0.73
- TypeScript
- @react-native-voice/voice voor spraakherkenning
- AsyncStorage voor lokale opslag

## Licentie

MIT
