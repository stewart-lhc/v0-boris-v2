import fs from 'fs';

const inputFile = 'messages/de.json';
const outputFile = 'messages/de.json';

let content = fs.readFileSync(inputFile, 'utf-8');

// Common German character encoding fixes
const replacements = {
  // Resolutions
  '1024�1024': '1024×1024',
  '256�256': '256×256',
  '512�512': '512×512',
  '2048�2048': '2048×2048',
  '4096�4096': '4096×4096',
  ' � ': ' • ',

  // Common German words
  'f�r': 'für',
  '�ber': 'über',
  'Aufl�sung': 'Auflösung',
  'Aufl�sungsskala': 'Auflösungsskala',
  'k�nnen': 'können',
  'Ger�t': 'Gerät',
  'Ger�ten': 'Geräten',
  'schlie�en': 'schließen',
  'Schlie�en': 'Schließen',
  'L�sung': 'Lösung',
  'H�her': 'Höher',
  'h�her': 'höher',
  'pr�zise': 'präzise',
  'W�hlen': 'Wählen',
  'w�hlen': 'wählen',
  'unterst�tzt': 'unterstützt',
  'schw�chere': 'schwächere',
  'sch�rfer': 'schärfer',
  'pr�fen': 'prüfen',
  'Oberfl�chen': 'Oberflächen',
  'n�tig': 'nötig',
  'l�uft': 'läuft',
  'Gr��e': 'Größe',
  'gr��er': 'größer',
  'gleichm��ig': 'gleichmäßig',
  'F�higkeiten': 'Fähigkeiten',
  '�bermittlung': 'Übermittlung',
  '�bermittelt': 'übermittelt',
  'ausschlie�lich': 'ausschließlich',
  'ausf�hren': 'ausführen',
  'vollst�ndig': 'vollständig',
  'Qualit�t': 'Qualität',
  'best�tigen': 'bestätigen',
  'm�glich': 'möglich',
  'zus�tzlich': 'zusätzlich',
  'Leistungsf�higkeit': 'Leistungsfähigkeit',
  'tats�chlich': 'tatsächlich',
  'nat�rlich': 'natürlich',
  'Pr�fung': 'Prüfung',
  'erm�glicht': 'ermöglicht',
  'Erkl�rung': 'Erklärung',
  'erkl�rt': 'erklärt',
  'verz�gern': 'verzögern',
  'Verf�gung': 'Verfügung',
  'Unterst�tzung': 'Unterstützung',
  'Schl�ssel': 'Schlüssel',
  'Ma�nahmen': 'Maßnahmen',
  '�ndern': 'ändern',
  '�nderung': 'Änderung',
  '�ffnen': 'öffnen',
  'n�chste': 'nächste',
  'h�ufig': 'häufig',
  'einf�gen': 'einfügen',
  'Einf�hrung': 'Einführung',
  'zur�ck': 'zurück',
  'Zur�ck': 'Zurück',
  'erf�llt': 'erfüllt',
  'gew�hnlich': 'gewöhnlich',
  'sp�ter': 'später',
  'Gr�n': 'Grün',
  'gr�n': 'grün',
  // Additional missing patterns
  'Parallelverarbeitungsf�higkeit': 'Parallelverarbeitungsfähigkeit',
  'Stabilit�tsindikator': 'Stabilitätsindikator',
  'Stabilit�t': 'Stabilität',
  'n�her': 'näher',
  'Kompatibilit�t': 'Kompatibilität',
  'Bildschirmaufl�sung': 'Bildschirmauflösung',
  'Basisaufl�sung': 'Basisauflösung',
  'Renderaufl�sung': 'Renderauflösung',
  'Pers�nliche': 'Persönliche',
  'erw�rmen': 'erwärmen',
  'fl�ssige': 'flüssige',
  'Mobilger�te': 'Mobilgeräte',
  'Mobilger�t': 'Mobilgerät',
  'H�ufige': 'Häufige',
  'h�ufige': 'häufige',
  'l�sen': 'lösen',
  'pr�fen': 'prüfen',
  'Pr�fung': 'Prüfung',
  'K�hlung': 'Kühlung',
  'durchf�hren': 'durchführen',
  'F�r': 'Für',
  'f�r': 'für',
  'l�schen': 'löschen',
  'erh�hen': 'erhöhen',
  'Pr�fen': 'Prüfen',
  'M�glicherweise': 'Möglicherweise',
  'm�glicherweise': 'möglicherweise',
  '�ltere': 'ältere',
  '�lter': 'älter',
  'Standardaufl�sung': 'Standardauflösung',
};

// Sort by length (longest first) to avoid partial matches
const sortedReplacements = Object.entries(replacements).sort((a, b) => b[0].length - a[0].length);

for (const [old, newVal] of sortedReplacements) {
  content = content.split(old).join(newVal);
}

fs.writeFileSync(outputFile, content, 'utf-8');

console.log('✓ German encoding issues fixed');

try {
  JSON.parse(content);
  console.log('✓ JSON format validated');
} catch (e) {
  console.error('✗ JSON format error:', e.message);
}
