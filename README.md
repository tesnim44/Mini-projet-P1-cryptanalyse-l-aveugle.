# Double Chiffre

Mini-projet P1 : cryptanalyse à l'aveugle.

## Sujet

Application locale qui retrouve un texte chiffré par deux procédés classiques
distincts, sans connaître leur ordre, les clés ni la langue (français, anglais
ou arabe). Objectif : afficher le résultat en moins de 15 secondes.

Procédés et clés pris en charge :

| Procédé | Clés testées |
|---|---|
| César | décalages de 1 à m−1 (m = taille de l'alphabet) |
| Vigenère | 2 ou 3 décalages distincts parmi 1, 2, 3, 4 |
| Affine | a ∈ {5, 7, 11}, b de 0 à m−1 |
| Rail Fence | 2 à 5 rails |
| Colonnes | largeur 3 ou 4, permutations non identiques |

## Installation

Prérequis : Python 3.

Windows (PowerShell) :

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Linux ou macOS :

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Lancement

```bash
streamlit run app.py
```

Ouvrir ensuite l'adresse locale affichée dans le terminal.

## Exemple de test

Coller ce message, puis cliquer sur « Analyser » :

```text
سمثنث اإوا بجسبص ثخ ءذز أيصأ سآ يذقبمس ةءغثئضإ بزسزببن. رذبنء خضببء ثض مظذجسس صنبذء ءوزببذث ذءص سحذصذ ختآببث ذءثكغ. بةغء ذءذيب ءؤبببخ ثبأاا ظيثجقت ئكثذ عببب سذوذنأ يثس ثذءضيث. قضصخثص قيثصصث ظبرم ضضيثذ ءثئبصب ءزغبققثب وب ثئضببب.
```

Résultat attendu (français) :

```text
يجتمع هواة الفلك في سهل بعيد عن مصابيح المدينة الساطعة. يتولى اثنان من الطلاب تثبيت المنظار فوق قاعدة معدنية ثقيلة. تحمل خريطة السماء أسماء النجوم التي يمكن رؤيتها هذا المساء. نستعمل مصباحا أحمر خافتا لقراءة العلامات في الظلام.
```

Chiffrement utilisé : Affine (a=5, b=1) → Transposition par colonnes ([3, 4, 2, 1]) .


Tests automatiques :

```bash
pytest -q
```

## Architecture

| Fichier ou dossier | Rôle |
|---|---|
| `app.py` | Point d'entrée |
| `ui/` | Formulaire et affichage des résultats |
| `services/` | Orchestration, chronométrage et classement |
| `core/` | Normalisation, espaces et ponctuation |
| `cryptanalysis/` | Clés, paires, recherche et équivalences |
| `crypto/` | Chiffrement et déchiffrement |
| `language/`, `models/` | Notation linguistique locale |
| `config/` | Alphabets et paramètres |
| `tests/` | Tests automatiques |

## Limites

- Un texte très court ne permet pas de conclure.
- Les modèles de langue sont petits : noms propres et vocabulaire spécialisé
  peuvent tromper le classement.
- Retrouver le texte clair ne prouve pas toujours l'ordre des procédés.
  Exemple : `ABC`, avec César +2 et la clé Vigenère B, donne `DEF` dans les
  deux ordres.
- Seuls deux procédés et les clés ci-dessus sont pris en charge.

## Aide extérieure

- **Claude (Anthropic)** : analyse de l'énoncé, revue du code, liste des
  corrections, prompt de correction et proposition d'interface, messages de test et rédaction de ce README.
- **OpenAI** :  écriture et correction du code .

## Auteur
Tesnim Maâtalli , Li3-Td2-Tp3