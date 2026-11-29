# Design plan, v2: "גיליון מפה"

## Subject
IDF intelligence cadet, a week before a theory exam. The product is a journey across a map. Primary job: move station to station, actually remember the material, and jump freely.

## Color (from the IDF 1:50,000 topographic map sheet, not from the AI palette)
- --sheet  #E4EBDC  pale map-sheet green (paper)
- --ink    #1D2521  map ink (grid, text)
- --contour #A9784A brown contour lines
- --water  #3D78A8  hydrography blue (secondary info: clips, links)
- --over   #C8102E  red overprint: the route, current progress, redaction stamps
- --veg    #CFDDBF  vegetation tint (cards/zones)
Dark = "night with a red lens": #151B18 base, contours #5a4632, overprint #FF4D5E, ink #E3E9DF.

## Type
- Karantina (700): condensed display, like letters stenciled on a map/crate. Station names, region names, big numbers.
- Frank Ruhl Libre: classic Hebrew serif for reading the briefing (line-height 1.75).
Two clearly distinct families.

## Layout
Home = full map sheet: an SVG with generated contour lines, a coordinate grid at the margins, 4 zones, and a red route connecting circular station markers. To the side, a "map legend" panel: continue, progress, index of all stations.
  [ legend | ======= map sheet + route ======= ]   desktop
  [ map (route snakes downward) ] [ legend ]       mobile
Station = "dossier": header with grid reference, then a rail of 4 sequential steps (a real sequence, so numbering is justified).
  briefing: cards with snap scrolling, key terms redacted by black bars -> tap to reveal (active recall)
  exercise: sort / match / order / decode / T-F
  clip: YouTube IFrame API, marks "watched" at the end, fallback "open on YouTube from m:ss"
  checkpoint: 3-5 questions, 80% = station passed (soft lock, never blocks)
Right alignment (RTL), 760px reading column.

## Principles
- Boldness in one place: the map + the red overprint. The rest is quiet: no shadows, no gradients, no hover animations.
- Redaction is the learning mechanic, not decoration.
- Free movement everywhere: station index in every screen.
- Words: plain verbs. "מתחילים", "חשוף הכל", "לתחנה הבאה".

## Review vs. defaults
Rejected: dark + acid accent (generic "intel" look), cream dossier with serif and clay (default #1), identical SaaS cards.
Changed: instead of "dossier on cream" -> topographic sheet green with red overprint, an actual map language cadets know.
