/**
 * Furniture, from sofas to garden chairs. Each line is one thing:
 * `file | kind | from | to | colour | material | turns | color code | en | de | es`.
 */
export const FURNITURE = `
sofa | Seating | 420 | 980 | Beige | Walnut | turns | #9f8e80 | Two-seater sofa with a carved frame | Zweisitzer mit geschnitztem Rahmen | Sofá de dos plazas con marco tallado
sofa-2 | Seating | 690 | 1900 | Black | Leather | turns | #3b3531 | Black leather sofa | Schwarzes Ledersofa | Sofá de cuero negro
sofa-3 | Seating | 380 | 1100 | Brown | Leather | | #79604d | Large sofa with cushions | Großes Sofa mit Kissen | Sofá grande con cojines
painted-wooden-sofa | Seating | 240 | 620 | Blue | Pine | | #797571 | Blue wooden bench with a cushion | Blaue Holzbank mit Polster | Banco azul de madera con cojín
chinese-sofa | Seating | 480 | 1400 | Brown | Walnut | | #7f5d4b | Low daybed in dark wood | Niedrige Liege aus dunklem Holz | Diván bajo de madera oscura
armchair | Seating | 180 | 560 | Grey | Wool | turns | #a09892 | Armchair with a carved frame | Sessel mit geschnitztem Rahmen | Sillón con marco tallado
greenchair | Seating | 160 | 490 | Green | Wool | turns | #4f4e46 | Green salon armchair | Grüner Salonsessel | Sillón verde de salón
mid-century-lounge-chair | Seating | 390 | 1450 | Brown | Leather | turns | #806353 | Mid-century lounge chair | Loungesessel aus den Sechzigern | Sillón de los años sesenta
modern-arm-chair | Seating | 190 | 640 | Black | Oak | turns | #775f4e | Oak armchair with black cushions | Eichensessel mit schwarzen Polstern | Sillón de roble con cojines negros
rockingchair | Seating | 90 | 320 | Brown | Oak | turns | #5a423a | Rocking chair | Schaukelstuhl | Mecedora
dining-chair-2 | Seating | 60 | 180 | Brown | Wool | | #493e3a | Quilted dining chair | Gesteppter Esszimmerstuhl | Silla de comedor acolchada
woodenchair | Seating | 140 | 420 | Brown | Oak | | #745b55 | High-backed armchair | Lehnstuhl mit hohem Rücken | Sillón de respaldo alto
painted-wooden-chair | Seating | 35 | 110 | White | Pine | | #dfd9d2 | White kitchen chair | Weißer Küchenstuhl | Silla de cocina blanca
painted-wooden-chair-2 | Seating | 35 | 120 | Blue | Pine | | #888d8c | Pale blue farmhouse chair | Hellblauer Bauernstuhl | Silla de campo azul claro
chinese-armchair | Seating | 210 | 760 | Brown | Walnut | | #61473c | Curved armchair in dark wood | Geschwungener Armlehnstuhl | Silla de brazos curvados
gallinera-chair | Seating | 120 | 380 | Brown | Oak | | #3f3834 | Carved armchair with a box seat | Geschnitzter Truhenstuhl | Silla tallada con arcón
bar-chair-round | Seating | 70 | 210 | Brown | Walnut | | #49352a | Bar stool with a low back | Barhocker mit niedriger Lehne | Taburete de bar con respaldo
metal-stool | Seating | 55 | 190 | Brown | Leather | | #62483a | Swivel stool with a leather seat | Drehhocker mit Ledersitz | Taburete giratorio de cuero
metal-stool-2 | Seating | 45 | 140 | Black | Steel | | #726254 | Workshop stool | Werkstatthocker | Taburete de taller
metal-stool-3 | Seating | 60 | 170 | Green | Steel | | #484339 | Green metal counter stool | Grüner Metallhocker | Taburete metálico verde
wooden-stool | Seating | 30 | 95 | Brown | Pine | | #857167 | Turned wooden stool | Gedrechselter Holzhocker | Taburete torneado
wooden-stool-2 | Seating | 40 | 130 | Brown | Oak | | #865b46 | Rustic bench stool | Rustikaler Hocker | Banqueta rústica
painted-wooden-stool | Seating | 25 | 80 | White | Pine | | #978678 | White kitchen stool | Weißer Küchenhocker | Taburete blanco de cocina
painted-wooden-bench | Seating | 90 | 280 | Red | Pine | | #704e48 | Red hallway bench | Rote Flurbank | Banco rojo de recibidor
ottoman | Seating | 80 | 260 | Brown | Leather | | #463f3c | Leather footstool | Lederhocker | Reposapiés de cuero
dining-table | Tables | 190 | 640 | Beige | Pine | | #ab886d | Dining table with its cloth | Esstisch mit Tischdecke | Mesa de comedor con mantel
round-wooden-table | Tables | 160 | 520 | Brown | Walnut | turns | #4a3732 | Round pedestal table | Runder Tisch mit Mittelfuß | Mesa redonda de pedestal
round-wooden-table-2 | Tables | 140 | 430 | Brown | Oak | | #423835 | Round bistro table | Runder Bistrotisch | Mesa redonda de bistró
wooden-table-2 | Tables | 120 | 380 | Brown | Oak | | #a36649 | Oak kitchen table | Küchentisch aus Eiche | Mesa de cocina de roble
woodentable | Tables | 260 | 890 | Brown | Oak | | #7b614a | Long refectory table | Langer Refektoriumstisch | Mesa larga de refectorio
painted-wooden-table | Tables | 180 | 520 | Blue | Pine | | #6e777d | Blue farmhouse table | Blauer Bauerntisch | Mesa de campo azul
coffeetable | Tables | 110 | 340 | Black | Walnut | | #444341 | Black coffee table with drawers | Schwarzer Couchtisch mit Schubladen | Mesa de centro negra con cajones
coffee-table-round | Tables | 150 | 490 | White | Steel | turns | #8e8d90 | Round marble coffee table | Runder Couchtisch aus Marmor | Mesa de centro redonda de mármol
modern-coffee-table | Tables | 140 | 460 | Beige | Oak | turns | #a67a55 | Coffee table in oak and stone | Couchtisch aus Eiche und Stein | Mesa de centro de roble y piedra
modern-coffee-table-2 | Tables | 190 | 580 | Black | Walnut | | #5a4d47 | Low table with an inlaid top | Niedriger Tisch mit Einlegearbeit | Mesa baja con marquetería
industrial-coffee-table | Tables | 95 | 320 | Black | Steel | | #675650 | Side table with a steel frame | Beistelltisch mit Stahlrahmen | Mesa auxiliar con marco de acero
chinese-tea-table | Tables | 130 | 420 | Brown | Walnut | | #7a5f54 | Low tea table | Niedriger Teetisch | Mesa de té baja
gothic-coffee-table | Tables | 210 | 690 | Brown | Oak | | #675f5c | Carved coffee table | Geschnitzter Couchtisch | Mesa de centro tallada
side-table | Tables | 45 | 140 | Beige | Pine | | #a36f4d | Side table with two shelves | Beistelltisch mit zwei Böden | Mesa auxiliar con dos estantes
side-table-tall | Tables | 50 | 160 | Brown | Walnut | | #493732 | Tall plant stand | Hoher Blumentisch | Pedestal alto para plantas
woodentable-2 | Tables | 70 | 230 | Brown | Walnut | | #413532 | Small round side table | Kleiner runder Beistelltisch | Mesita redonda
classicconsole | Tables | 240 | 820 | Black | Walnut | | #44403e | Console table with curved legs | Konsolentisch mit geschwungenen Beinen | Consola de patas curvadas
chinese-console-table | Tables | 260 | 880 | Brown | Walnut | | #775a4e | Narrow altar table | Schmaler Altartisch | Consola estrecha de altar
modern-wooden-cabinet | Storage | 290 | 960 | Brown | Walnut | turns | #7c6045 | Low sideboard with slatted doors | Niedriges Sideboard mit Lamellentüren | Aparador bajo con puertas de listones
vintage-cabinet | Storage | 380 | 1300 | Brown | Walnut | | #43332e | Dresser with glass doors | Buffet mit Glastüren | Vitrina con aparador
painted-wooden-cabinet | Storage | 140 | 460 | White | Pine | | #bfb4a4 | White kitchen cupboard | Weißer Küchenschrank | Alacena blanca de cocina
painted-wooden-cabinet-2 | Storage | 170 | 540 | Blue | Pine | | #565a5d | Blue kitchen dresser | Blaues Küchenbuffet | Alacena azul de cocina
chinese-cabinet | Storage | 340 | 1250 | Brown | Walnut | | #654538 | Tall cabinet with open shelves | Hoher Schrank mit offenen Fächern | Armario alto con estantes
chinese-commode | Storage | 360 | 1400 | Red | Walnut | | #64473c | Sideboard with brass fittings | Anrichte mit Messingbeschlägen | Aparador con herrajes de latón
drawer-cabinet | Storage | 180 | 560 | Beige | Oak | turns | #a57955 | Shelf unit with drawers | Regal mit Schubladen | Estantería con cajones
vintage-wooden-drawer | Storage | 150 | 520 | Brown | Oak | | #865538 | Filing drawers from an old office | Karteischrank aus einem alten Büro | Archivador de una oficina antigua
gothiccabinet | Storage | 480 | 1700 | Brown | Oak | | #493931 | Carved oak cupboard | Geschnitzter Eichenschrank | Armario tallado de roble
gothiccommode | Storage | 290 | 980 | Brown | Oak | | #4f332a | Chest of drawers with arches | Kommode mit Bogenmuster | Cómoda con arcos
woodentable-3 | Storage | 220 | 740 | Brown | Oak | | #7b6356 | Sideboard with one door | Anrichte mit einer Tür | Aparador con una puerta
gallinera-table | Storage | 190 | 640 | Brown | Oak | | #463e3a | Linenfold chest | Truhe mit Faltwerk | Arcón tallado
wooden-bookshelf-worn | Storage | 60 | 210 | Grey | Pine | | #9d857b | Weathered bookshelf | Verwittertes Bücherregal | Estantería envejecida
shelf | Storage | 70 | 230 | White | Pine | | #9d9590 | White bookshelf | Weißes Bücherregal | Estantería blanca
painted-wooden-shelves | Storage | 40 | 130 | Red | Pine | | #624742 | Small red wall shelf | Kleines rotes Wandregal | Repisa roja pequeña
wooden-display-shelves | Storage | 110 | 360 | Beige | Oak | | #cd9062 | Cube shelf in light wood | Würfelregal aus hellem Holz | Estantería de cubos
steel-frame-shelves | Storage | 90 | 290 | Beige | Steel | turns | #cb9f73 | Open shelf with a steel frame | Offenes Regal mit Stahlrahmen | Estantería abierta de acero
steel-frame-shelves-2 | Storage | 60 | 190 | Beige | Steel | | #c2996f | Narrow shelf with a steel frame | Schmales Regal mit Stahlrahmen | Estantería estrecha de acero
steel-frame-shelves-3 | Storage | 160 | 510 | Brown | Steel | | #7c5d4c | Wide room divider shelf | Breites Raumteilerregal | Estantería separadora ancha
painted-wooden-nightstand | Storage | 35 | 120 | Blue | Pine | | #69625d | Blue bedside table | Blauer Nachttisch | Mesilla azul
classicnightstand | Storage | 60 | 220 | Black | Walnut | | #48413e | Dark bedside table | Dunkler Nachttisch | Mesilla oscura
gothicbed | Beds | 420 | 1500 | Brown | Oak | turns | #5f4b43 | Carved double bed | Geschnitztes Doppelbett | Cama doble tallada
vintage-day-bed | Beds | 210 | 680 | Brown | Oak | turns | #a78a73 | Cane daybed with cushions | Tagesbett aus Rattan mit Kissen | Diván de caña con cojines
old-bed-frame | Beds | 70 | 240 | White | Steel | | #877468 | Iron bed frame | Eisernes Bettgestell | Cama de hierro
schooldesk | Desks | 40 | 140 | Beige | Steel | | #70665e | School desk | Schulpult | Pupitre escolar
metal-office-desk | Desks | 160 | 540 | Grey | Steel | turns | #6b6869 | Steel office desk | Schreibtisch aus Stahl | Escritorio de acero
small-wooden-table | Desks | 110 | 390 | Brown | Oak | | #6a523d | Writing desk in oak | Schreibtisch aus Eiche | Escritorio de roble
outdoor-table-chair-set | Outdoor | 90 | 280 | Beige | Steel | turns | #b67f59 | Folding garden table with two chairs | Klappbarer Gartentisch mit zwei Stühlen | Mesa plegable con dos sillas
plastic-monobloc-chair | Outdoor | 8 | 25 | White | |  | #d0c9c2 | White garden chair | Weißer Gartenstuhl | Silla blanca de jardín
wooden-picnic-table | Outdoor | 120 | 380 | Brown | Pine | | #8f7360 | Picnic table with benches | Picknicktisch mit Bänken | Mesa de pícnic con bancos
folding-wooden-stool | Outdoor | 20 | 65 | Beige | Pine | | #846b5a | Folding camping stool | Klapphocker fürs Camping | Taburete plegable de camping
`;
