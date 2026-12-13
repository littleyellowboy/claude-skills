# Charte « encre et papier » en Flutter

Polices : copier `polices/*.woff2` n'est pas possible tel quel (Flutter veut du TTF/OTF) : télécharger Barlow et Barlow Condensed en TTF depuis le dépôt officiel (github.com/google/fonts, dossiers `ofl/barlow` et `ofl/barlowcondensed`), les mettre dans `assets/polices/` avec `OFL.txt`, et les déclarer :

```yaml
flutter:
  fonts:
    - family: Barlow
      fonts:
        - asset: assets/polices/Barlow-Regular.ttf
        - asset: assets/polices/Barlow-Medium.ttf
          weight: 500
        - asset: assets/polices/Barlow-SemiBold.ttf
          weight: 600
    - family: BarlowCondensed
      fonts:
        - asset: assets/polices/BarlowCondensed-SemiBold.ttf
          weight: 600
        - asset: assets/polices/BarlowCondensed-Bold.ttf
          weight: 700
```

Thème (accent de l'appli à adapter, voir la table du SKILL.md) :

```dart
import 'package:flutter/material.dart';

class Charte {
  static const accentClair = Color(0xFF0E6B73);   // live-translate
  static const accentSombre = Color(0xFF5CC2CB);

  static ThemeData clair() => _theme(Brightness.light, const ColorScheme(
        brightness: Brightness.light,
        primary: accentClair, onPrimary: Color(0xFFFFFFFF),
        secondary: Color(0xFF5A6172), onSecondary: Color(0xFFFFFFFF),
        error: Color(0xFFB42318), onError: Color(0xFFFFFFFF),
        surface: Color(0xFFF5F6F8), onSurface: Color(0xFF161A23),
        surfaceContainerHighest: Color(0xFFFFFFFF), outline: Color(0xFF7C8494), outlineVariant: Color(0xFFDADFE7),
      ));

  static ThemeData sombre() => _theme(Brightness.dark, const ColorScheme(
        brightness: Brightness.dark,
        primary: accentSombre, onPrimary: Color(0xFF14171D),
        secondary: Color(0xFFA3AAB8), onSecondary: Color(0xFF14171D),
        error: Color(0xFFFF8A7A), onError: Color(0xFF14171D),
        surface: Color(0xFF14171D), onSurface: Color(0xFFE8EAEE),
        surfaceContainerHighest: Color(0xFF1C2028), outline: Color(0xFF6B7383), outlineVariant: Color(0xFF2C323C),
      ));

  static ThemeData _theme(Brightness b, ColorScheme c) {
    final base = ThemeData(useMaterial3: true, colorScheme: c, fontFamily: 'Barlow');
    return base.copyWith(
      scaffoldBackgroundColor: c.surface,
      appBarTheme: AppBarTheme(backgroundColor: c.surface, foregroundColor: c.onSurface, elevation: 0, centerTitle: false,
          titleTextStyle: TextStyle(fontFamily: 'BarlowCondensed', fontWeight: FontWeight.w700, fontSize: 34, color: c.onSurface)),
      textTheme: base.textTheme.apply(bodyColor: c.onSurface, displayColor: c.onSurface).copyWith(
          displayLarge: const TextStyle(fontFamily: 'BarlowCondensed', fontWeight: FontWeight.w700, fontSize: 90,
              fontFeatures: [FontFeature.tabularFigures()]),
          bodyMedium: const TextStyle(fontSize: 17)),
      filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(minimumSize: const Size(48, 48),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)))),
      outlinedButtonTheme: OutlinedButtonThemeData(style: OutlinedButton.styleFrom(minimumSize: const Size(48, 48),
          side: BorderSide(color: c.outlineVariant), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)))),
      dividerTheme: DividerThemeData(color: c.outlineVariant, thickness: 1),
      inputDecorationTheme: InputDecorationTheme(filled: true, fillColor: c.surfaceContainerHighest,
          border: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: BorderSide(color: c.outline))),
    );
  }
}
// MaterialApp(theme: Charte.clair(), darkTheme: Charte.sombre(), themeMode: ThemeMode.system, …)
```

Mêmes principes que le SKILL.md : titre sur le fond (pas d'AppBar colorée), listes en `ListTile` séparées par `Divider`, un seul `FilledButton` par écran, cibles 48 dp.

## Fenêtre de confirmation
Jamais d'`AlertDialog` brut : même fenêtre que sur le web, en bas de l'écran, titre = la question, bouton = le verbe.
```dart
/// true seulement si l'utilisateur touche le bouton d'action (fond, retour, Annuler = false).
Future<bool> demander(BuildContext context, String message,
    {String? titre, String oui = 'OK', String non = 'Annuler', bool danger = false}) async {
  final c = Theme.of(context).colorScheme;
  final r = await showModalBottomSheet<bool>(
    context: context, useSafeArea: true, backgroundColor: c.surface,
    shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
    builder: (context) => Padding(
      padding: const EdgeInsets.all(20),
      child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
        if (titre != null) Text(titre, style: const TextStyle(fontFamily: 'BarlowCondensed', fontWeight: FontWeight.w700, fontSize: 28)),
        const SizedBox(height: 8),
        Text(message, style: const TextStyle(fontSize: 18)),
        const SizedBox(height: 20),
        Row(children: [
          Expanded(child: OutlinedButton(autofocus: danger, onPressed: () => Navigator.pop(context, false), child: Text(non))),
          const SizedBox(width: 8),
          Expanded(child: FilledButton(autofocus: !danger,
              style: danger ? FilledButton.styleFrom(backgroundColor: c.error, foregroundColor: c.onError) : null,
              onPressed: () => Navigator.pop(context, true), child: Text(oui))),
        ]),
      ]),
    ),
  );
  return r ?? false;
}
```
