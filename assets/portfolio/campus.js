// Campus di Ottobrunn. Le immagini complete si caricano nel visore su richiesta.
(()=>{
'use strict';
const root=document.getElementById('campus-germania');
if(!root)return;
const $=s=>document.getElementById('otn-'+s),all=s=>Array.from(root.querySelectorAll(s));
const modal=$('viewer'),big=$('big'),pane=$('pane'),pt=new Map;
const names={"d7":"CAD 07 · Prospetti est e ovest","d8":"CAD 08 · Prospetti sud e nord","d10":"CAD 10 · Ala est dalla corte","d11":"CAD 11 · Corti del corpo centrale","d6":"CAD 06 · Pianta della copertura","iso":"AutoCAD 3D · Angolo sud-est","retro":"AutoCAD 3D · Vista da nord-ovest","tetto":"AutoCAD 3D · Falde e lucernari","corte":"AutoCAD 3D · Affaccio sulle corti","m1":"IFC · Vista da sud-est","m2":"IFC · Vista da nord-ovest","m3":"IFC · Scala a chiocciola","m4":"IFC · Lucernari del corpo centrale","m5":"IFC · Portale est AP043","m6":"IFC · Balconi e pensilina","b7":"Tav. 07 · Prospetti est e ovest","b8":"Tav. 08 · Prospetti sud e nord","b10":"Tav. 10 · Ala est dalla corte","b11":"Tav. 11 · Corti del corpo centrale","b6":"Tav. 06 · Pianta della copertura","b13":"Tav. 13 · Assonometrie del modello","b14":"Tav. 14 · Dettagli dell’involucro","b15":"Tav. 15 · Serramenti e lucernari","b16":"Tav. 16 · Aperture AP001 – AP105","b17":"Tav. 17 · Aperture AP106 – AP205","render":"Render · Angolo sud-est del campus","n7":"Nuvola · Prospetto est","c7":"AutoCAD 2D · Prospetto est","n10":"Nuvola · Corte est","c10":"AutoCAD 2D · Corte est","n6":"Nuvola · Pianta della copertura","c6":"AutoCAD 2D · Pianta della copertura","n8":"Nuvola · Prospetto sud","c8":"AutoCAD 2D · Prospetto sud"};
const schedules=[[["Fronte","Finestre","Portali","Totale"],[["Est",75,3,78],["Sud",52,1,53],["Ovest",39,0,39],["Nord",27,0,27],["Centro est",3,0,3],["Centro ovest",5,0,5]],"201 finestre e 4 portali vetrati. I 18 lucernari in copertura sono conteggiati a parte."],[["Sigla","Fronte","L × H (m)"],[["AP004","Sud","2,90 × 3,20"],["AP043","Est","2,15 × 2,85"],["AP111","Est","2,55 × 2,90"],["AP115","Est","2,95 × 3,55"]],"Tre portali si aprono sul fronte est e uno sul fronte sud. Le misure si riferiscono al vano."],[["L × H (m)","Quantità"],[["1,10 × 1,65",104],["1,15 × 1,65",28],["1,40 × 2,35",14],["1,00 × 1,65",12],["1,20 × 2,05",8],["1,40 × 2,30",7],["1,05 × 2,05",6],["1,35 × 1,65",6],["1,05 × 1,55",6],["1,20 × 1,60",4],["1,20 × 2,10",4],["1,55 × 2,30",2],["2,90 × 3,20",1],["2,15 × 2,85",1],["2,55 × 2,90",1],["2,95 × 3,55",1]],"Dimensioni nominali delle aperture in facciata, escluse le basi dei lucernari."],[["Elemento","Quantità"],[["Lucernari",18],["Falde",7],["Rialzi quadrati",6]],"I lucernari del corpo centrale sono disposti su due file di nove."],[["Area","Superficie (m²)"],[["Piazzale ovest","1101,45"],["Corte ovest","451,14"],["Corte e rampa est","443,33"],["Percorsi perimetrali","2025,66"]],"Superfici ricostruite dal rilievo aereo, interpolate dove il terreno è coperto."],[["Elemento","Quantità"],[["Pensiline",3],["Balconi a nord",2],["Scale esterne",2],["Parapetti esterni",3]],"Sui fronti delle corti si distinguono i collegamenti esterni tra le ali."]];
const apertures={
 "AP001":["Sud","1,10","1,65","Finestra",[16,0.039774,0.15396]],
 "AP002":["Sud","1,10","1,65","Finestra",[16,0.039774,0.173219]],
 "AP003":["Sud","1,10","1,65","Finestra",[16,0.039774,0.192479]],
 "AP004":["Sud","2,90","3,20","Portale vetrato",[16,0.039774,0.211738]],
 "AP005":["Sud","1,10","1,65","Finestra",[16,0.039774,0.230997]],
 "AP006":["Sud","1,10","1,65","Finestra",[16,0.039774,0.250256]],
 "AP007":["Sud","1,10","1,65","Finestra",[16,0.039774,0.269516]],
 "AP008":["Sud","1,10","1,65","Finestra",[16,0.039774,0.288775]],
 "AP009":["Sud","1,10","1,65","Finestra",[16,0.039774,0.308034]],
 "AP010":["Sud","1,10","1,65","Finestra",[16,0.039774,0.327293]],
 "AP011":["Sud","1,10","1,65","Finestra",[16,0.039774,0.346553]],
 "AP012":["Sud","1,10","1,65","Finestra",[16,0.039774,0.365812]],
 "AP013":["Sud","1,10","1,65","Finestra",[16,0.039774,0.385071]],
 "AP014":["Sud","1,10","1,65","Finestra",[16,0.039774,0.40433]],
 "AP015":["Sud","1,10","1,65","Finestra",[16,0.039774,0.42359]],
 "AP016":["Sud","1,10","1,65","Finestra",[16,0.039774,0.442849]],
 "AP017":["Sud","1,10","1,65","Finestra",[16,0.039774,0.462108]],
 "AP018":["Sud","1,10","1,65","Finestra",[16,0.039774,0.481367]],
 "AP019":["Sud","1,10","1,65","Finestra",[16,0.039774,0.500627]],
 "AP020":["Sud","1,10","1,65","Finestra",[16,0.039774,0.519886]],
 "AP021":["Sud","1,10","1,65","Finestra",[16,0.039774,0.539145]],
 "AP022":["Sud","1,10","1,65","Finestra",[16,0.039774,0.558404]],
 "AP023":["Sud","1,10","1,65","Finestra",[16,0.039774,0.577664]],
 "AP024":["Sud","1,10","1,65","Finestra",[16,0.039774,0.596923]],
 "AP025":["Sud","1,10","1,65","Finestra",[16,0.039774,0.616182]],
 "AP026":["Sud","1,10","1,65","Finestra",[16,0.039774,0.635442]],
 "AP027":["Sud","1,10","1,65","Finestra",[16,0.039774,0.654701]],
 "AP028":["Sud","1,10","1,65","Finestra",[16,0.039774,0.67396]],
 "AP029":["Sud","1,10","1,65","Finestra",[16,0.039774,0.693219]],
 "AP030":["Sud","1,10","1,65","Finestra",[16,0.039774,0.712479]],
 "AP031":["Sud","1,10","1,65","Finestra",[16,0.039774,0.731738]],
 "AP032":["Sud","1,10","1,65","Finestra",[16,0.039774,0.750997]],
 "AP033":["Sud","1,10","1,65","Finestra",[16,0.039774,0.770256]],
 "AP034":["Sud","1,10","1,65","Finestra",[16,0.039774,0.789516]],
 "AP035":["Sud","1,10","1,65","Finestra",[16,0.039774,0.808775]],
 "AP036":["Sud","1,10","1,65","Finestra",[16,0.358443,0.15396]],
 "AP037":["Sud","1,10","1,65","Finestra",[16,0.358443,0.173219]],
 "AP038":["Sud","1,10","1,65","Finestra",[16,0.358443,0.192479]],
 "AP039":["Sud","1,10","1,65","Finestra",[16,0.358443,0.211738]],
 "AP040":["Est","1,05","2,05","Finestra",[16,0.358443,0.230997]],
 "AP041":["Est","1,05","2,05","Finestra",[16,0.358443,0.250256]],
 "AP042":["Est","1,05","2,05","Finestra",[16,0.358443,0.269516]],
 "AP043":["Est","2,15","2,85","Portale vetrato",[16,0.358443,0.288775]],
 "AP044":["Est","1,05","2,05","Finestra",[16,0.358443,0.308034]],
 "AP045":["Est","1,05","2,05","Finestra",[16,0.358443,0.327293]],
 "AP046":["Est","1,05","2,05","Finestra",[16,0.358443,0.346553]],
 "AP047":["Est","1,00","1,65","Finestra",[16,0.358443,0.365812]],
 "AP048":["Est","1,00","1,65","Finestra",[16,0.358443,0.385071]],
 "AP049":["Est","1,00","1,65","Finestra",[16,0.358443,0.40433]],
 "AP050":["Est","1,00","1,65","Finestra",[16,0.358443,0.42359]],
 "AP051":["Est","1,00","1,65","Finestra",[16,0.358443,0.442849]],
 "AP052":["Est","1,00","1,65","Finestra",[16,0.358443,0.462108]],
 "AP053":["Est","1,00","1,65","Finestra",[16,0.358443,0.481367]],
 "AP054":["Est","1,00","1,65","Finestra",[16,0.358443,0.500627]],
 "AP055":["Est","1,00","1,65","Finestra",[16,0.358443,0.519886]],
 "AP056":["Est","1,00","1,65","Finestra",[16,0.358443,0.539145]],
 "AP057":["Est","1,00","1,65","Finestra",[16,0.358443,0.558404]],
 "AP058":["Est","1,00","1,65","Finestra",[16,0.358443,0.577664]],
 "AP059":["Est","1,10","1,65","Finestra",[16,0.358443,0.596923]],
 "AP060":["Est","1,10","1,65","Finestra",[16,0.358443,0.616182]],
 "AP061":["Est","1,10","1,65","Finestra",[16,0.358443,0.635442]],
 "AP062":["Est","1,10","1,65","Finestra",[16,0.358443,0.654701]],
 "AP063":["Est","1,10","1,65","Finestra",[16,0.358443,0.67396]],
 "AP064":["Est","1,10","1,65","Finestra",[16,0.358443,0.693219]],
 "AP065":["Est","1,10","1,65","Finestra",[16,0.358443,0.712479]],
 "AP066":["Est","1,10","1,65","Finestra",[16,0.358443,0.731738]],
 "AP067":["Est","1,10","1,65","Finestra",[16,0.358443,0.750997]],
 "AP068":["Est","1,10","1,65","Finestra",[16,0.358443,0.770256]],
 "AP069":["Est","1,10","1,65","Finestra",[16,0.358443,0.789516]],
 "AP070":["Est","1,10","1,65","Finestra",[16,0.358443,0.808775]],
 "AP071":["Est","1,10","1,65","Finestra",[16,0.677111,0.15396]],
 "AP072":["Est","1,10","1,65","Finestra",[16,0.677111,0.173219]],
 "AP073":["Est","1,10","1,65","Finestra",[16,0.677111,0.192479]],
 "AP074":["Est","1,10","1,65","Finestra",[16,0.677111,0.211738]],
 "AP075":["Est","1,10","1,65","Finestra",[16,0.677111,0.230997]],
 "AP076":["Est","1,10","1,65","Finestra",[16,0.677111,0.250256]],
 "AP077":["Est","1,10","1,65","Finestra",[16,0.677111,0.269516]],
 "AP078":["Est","1,10","1,65","Finestra",[16,0.677111,0.288775]],
 "AP079":["Est","1,10","1,65","Finestra",[16,0.677111,0.308034]],
 "AP080":["Est","1,10","1,65","Finestra",[16,0.677111,0.327293]],
 "AP081":["Est","1,10","1,65","Finestra",[16,0.677111,0.346553]],
 "AP082":["Est","1,10","1,65","Finestra",[16,0.677111,0.365812]],
 "AP083":["Est","1,10","1,65","Finestra",[16,0.677111,0.385071]],
 "AP084":["Est","1,10","1,65","Finestra",[16,0.677111,0.40433]],
 "AP085":["Est","1,10","1,65","Finestra",[16,0.677111,0.42359]],
 "AP086":["Est","1,10","1,65","Finestra",[16,0.677111,0.442849]],
 "AP087":["Est","1,10","1,65","Finestra",[16,0.677111,0.462108]],
 "AP088":["Est","1,10","1,65","Finestra",[16,0.677111,0.481367]],
 "AP089":["Est","1,10","1,65","Finestra",[16,0.677111,0.500627]],
 "AP090":["Est","1,10","1,65","Finestra",[16,0.677111,0.519886]],
 "AP091":["Est","1,10","1,65","Finestra",[16,0.677111,0.539145]],
 "AP092":["Est","1,10","1,65","Finestra",[16,0.677111,0.558404]],
 "AP093":["Est","1,10","1,65","Finestra",[16,0.677111,0.577664]],
 "AP094":["Est","1,10","1,65","Finestra",[16,0.677111,0.596923]],
 "AP095":["Est","1,10","1,65","Finestra",[16,0.677111,0.616182]],
 "AP096":["Est","1,10","1,65","Finestra",[16,0.677111,0.635442]],
 "AP097":["Est","1,10","1,65","Finestra",[16,0.677111,0.654701]],
 "AP098":["Est","1,10","1,65","Finestra",[16,0.677111,0.67396]],
 "AP099":["Est","1,10","1,65","Finestra",[16,0.677111,0.693219]],
 "AP100":["Est","1,10","1,65","Finestra",[16,0.677111,0.712479]],
 "AP101":["Est","1,10","1,65","Finestra",[16,0.677111,0.731738]],
 "AP102":["Est","1,10","1,65","Finestra",[16,0.677111,0.750997]],
 "AP103":["Est","1,10","1,65","Finestra",[16,0.677111,0.770256]],
 "AP104":["Est","1,10","1,65","Finestra",[16,0.677111,0.789516]],
 "AP105":["Est","1,10","1,65","Finestra",[16,0.677111,0.808775]],
 "AP106":["Est","1,10","1,65","Finestra",[17,0.039774,0.15396]],
 "AP107":["Est","1,10","1,65","Finestra",[17,0.039774,0.173219]],
 "AP108":["Est","1,10","1,65","Finestra",[17,0.039774,0.192479]],
 "AP109":["Est","1,10","1,65","Finestra",[17,0.039774,0.211738]],
 "AP110":["Est","1,10","1,65","Finestra",[17,0.039774,0.230997]],
 "AP111":["Est","2,55","2,90","Portale vetrato",[17,0.039774,0.250256]],
 "AP112":["Est","1,10","1,65","Finestra",[17,0.039774,0.269516]],
 "AP113":["Est","1,10","1,65","Finestra",[17,0.039774,0.288775]],
 "AP114":["Est","1,10","1,65","Finestra",[17,0.039774,0.308034]],
 "AP115":["Est","2,95","3,55","Portale vetrato",[17,0.039774,0.327293]],
 "AP116":["Est","1,55","2,30","Finestra",[17,0.039774,0.346553]],
 "AP117":["Est","1,55","2,30","Finestra",[17,0.039774,0.365812]],
 "AP118":["Nord","1,35","1,65","Finestra",[17,0.039774,0.385071]],
 "AP119":["Nord","1,35","1,65","Finestra",[17,0.039774,0.40433]],
 "AP120":["Nord","1,35","1,65","Finestra",[17,0.039774,0.42359]],
 "AP121":["Nord","1,35","1,65","Finestra",[17,0.039774,0.442849]],
 "AP122":["Nord","1,35","1,65","Finestra",[17,0.039774,0.462108]],
 "AP123":["Nord","1,35","1,65","Finestra",[17,0.039774,0.481367]],
 "AP124":["Nord","1,40","2,35","Finestra",[17,0.039774,0.500627]],
 "AP125":["Nord","1,40","2,30","Finestra",[17,0.039774,0.519886]],
 "AP126":["Nord","1,40","2,35","Finestra",[17,0.039774,0.539145]],
 "AP127":["Nord","1,40","2,35","Finestra",[17,0.039774,0.558404]],
 "AP128":["Nord","1,40","2,30","Finestra",[17,0.039774,0.577664]],
 "AP129":["Nord","1,40","2,35","Finestra",[17,0.039774,0.596923]],
 "AP130":["Nord","1,40","2,35","Finestra",[17,0.039774,0.616182]],
 "AP131":["Nord","1,40","2,30","Finestra",[17,0.039774,0.635442]],
 "AP132":["Nord","1,40","2,35","Finestra",[17,0.039774,0.654701]],
 "AP133":["Nord","1,40","2,35","Finestra",[17,0.039774,0.67396]],
 "AP134":["Nord","1,40","2,30","Finestra",[17,0.039774,0.693219]],
 "AP135":["Nord","1,40","2,35","Finestra",[17,0.039774,0.712479]],
 "AP136":["Nord","1,40","2,35","Finestra",[17,0.039774,0.731738]],
 "AP137":["Nord","1,40","2,30","Finestra",[17,0.039774,0.750997]],
 "AP138":["Nord","1,40","2,35","Finestra",[17,0.039774,0.770256]],
 "AP139":["Nord","1,40","2,35","Finestra",[17,0.039774,0.789516]],
 "AP140":["Nord","1,40","2,30","Finestra",[17,0.039774,0.808775]],
 "AP141":["Nord","1,40","2,35","Finestra",[17,0.358443,0.15396]],
 "AP142":["Nord","1,40","2,35","Finestra",[17,0.358443,0.173219]],
 "AP143":["Nord","1,40","2,30","Finestra",[17,0.358443,0.192479]],
 "AP144":["Nord","1,40","2,35","Finestra",[17,0.358443,0.211738]],
 "AP145":["C. ovest","1,20","2,05","Finestra",[17,0.358443,0.230997]],
 "AP146":["C. ovest","1,20","2,05","Finestra",[17,0.358443,0.250256]],
 "AP147":["C. ovest","1,20","2,05","Finestra",[17,0.358443,0.269516]],
 "AP148":["C. ovest","1,20","2,05","Finestra",[17,0.358443,0.288775]],
 "AP149":["C. ovest","1,20","2,05","Finestra",[17,0.358443,0.308034]],
 "AP150":["Sud","1,20","1,60","Finestra",[17,0.358443,0.327293]],
 "AP151":["Sud","1,20","2,10","Finestra",[17,0.358443,0.346553]],
 "AP152":["Sud","1,20","1,60","Finestra",[17,0.358443,0.365812]],
 "AP153":["Sud","1,20","2,10","Finestra",[17,0.358443,0.385071]],
 "AP154":["Sud","1,20","1,60","Finestra",[17,0.358443,0.40433]],
 "AP155":["Sud","1,20","2,10","Finestra",[17,0.358443,0.42359]],
 "AP156":["Sud","1,20","1,60","Finestra",[17,0.358443,0.442849]],
 "AP157":["Sud","1,20","2,10","Finestra",[17,0.358443,0.462108]],
 "AP158":["C. est","1,20","2,05","Finestra",[17,0.358443,0.481367]],
 "AP159":["C. est","1,20","2,05","Finestra",[17,0.358443,0.500627]],
 "AP160":["C. est","1,20","2,05","Finestra",[17,0.358443,0.519886]],
 "AP161":["Sud","1,05","1,55","Finestra",[17,0.358443,0.539145]],
 "AP162":["Sud","1,05","1,55","Finestra",[17,0.358443,0.558404]],
 "AP163":["Sud","1,05","1,55","Finestra",[17,0.358443,0.577664]],
 "AP164":["Sud","1,05","1,55","Finestra",[17,0.358443,0.596923]],
 "AP165":["Sud","1,05","1,55","Finestra",[17,0.358443,0.616182]],
 "AP166":["Sud","1,05","1,55","Finestra",[17,0.358443,0.635442]],
 "AP167":["Ovest","1,15","1,65","Finestra",[17,0.358443,0.654701]],
 "AP168":["Ovest","1,15","1,65","Finestra",[17,0.358443,0.67396]],
 "AP169":["Ovest","1,15","1,65","Finestra",[17,0.358443,0.693219]],
 "AP170":["Ovest","1,15","1,65","Finestra",[17,0.358443,0.712479]],
 "AP171":["Ovest","1,15","1,65","Finestra",[17,0.358443,0.731738]],
 "AP172":["Ovest","1,15","1,65","Finestra",[17,0.358443,0.750997]],
 "AP173":["Ovest","1,15","1,65","Finestra",[17,0.358443,0.770256]],
 "AP174":["Ovest","1,15","1,65","Finestra",[17,0.358443,0.789516]],
 "AP175":["Ovest","1,15","1,65","Finestra",[17,0.358443,0.808775]],
 "AP176":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.15396]],
 "AP177":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.173219]],
 "AP178":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.192479]],
 "AP179":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.211738]],
 "AP180":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.230997]],
 "AP181":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.250256]],
 "AP182":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.269516]],
 "AP183":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.288775]],
 "AP184":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.308034]],
 "AP185":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.327293]],
 "AP186":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.346553]],
 "AP187":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.365812]],
 "AP188":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.385071]],
 "AP189":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.40433]],
 "AP190":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.42359]],
 "AP191":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.442849]],
 "AP192":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.462108]],
 "AP193":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.481367]],
 "AP194":["Ovest","1,15","1,65","Finestra",[17,0.677111,0.500627]],
 "AP195":["Ovest","1,10","1,65","Finestra",[17,0.677111,0.519886]],
 "AP196":["Ovest","1,10","1,65","Finestra",[17,0.677111,0.539145]],
 "AP197":["Ovest","1,10","1,65","Finestra",[17,0.677111,0.558404]],
 "AP198":["Ovest","1,10","1,65","Finestra",[17,0.677111,0.577664]],
 "AP199":["Ovest","1,10","1,65","Finestra",[17,0.677111,0.596923]],
 "AP200":["Ovest","1,10","1,65","Finestra",[17,0.677111,0.616182]],
 "AP201":["Ovest","1,10","1,65","Finestra",[17,0.677111,0.635442]],
 "AP202":["Ovest","1,10","1,65","Finestra",[17,0.677111,0.654701]],
 "AP203":["Ovest","1,10","1,65","Finestra",[17,0.677111,0.67396]],
 "AP204":["Ovest","1,10","1,65","Finestra",[17,0.677111,0.693219]],
 "AP205":["Ovest","1,10","1,65","Finestra",[17,0.677111,0.712479]]
};
const url=(key,thumb=false)=>'/assets/portfolio/campus/'+key+(thumb?'-sm':'')+'.webp';
function setpic(el,k){
 const src=url(k,el!==big);
 if(el.getAttribute('src')!==src)el.src=src;
 el.alt=names[k];el.dataset.key=k;
 el.classList.toggle('otn-clay',['iso','retro','tetto','corte'].includes(k));
 el.classList.toggle('otn-photo',k==='render');
}
function selectGroup(selector,attr,key){
 all(selector).forEach(b=>b.setAttribute("aria-pressed",b.dataset[attr]===key))
}
const orbit=$('orbit');
let frame=0,grab=null;
function turn(v){
 frame=(v%24+24)%24;
 const spin=$('spin'),src=url('g'+frame);
 if(spin.getAttribute('src')!==src)spin.src=src;
 orbit.setAttribute('aria-valuenow',frame*15);orbit.setAttribute('aria-valuetext',frame*15+' gradi')
}
// Fetch the other angles only when a visitor rotates the model.
let primed=false;
function prepareTurn(){
 if(primed || navigator.connection?.saveData)return;
 primed=true;
 for(let i=1;i<24;i++){
  const image=new Image();
  image.fetchPriority='low';image.src=url('g'+i)
 }
}
for(const btn of [orbit,$('gprev'),$('gnext')]){
 btn.addEventListener('pointerdown',prepareTurn,{once:true});
 btn.addEventListener('keydown',prepareTurn,{once:true})
}

$('gprev').onclick=()=>turn(frame-1);$('gnext').onclick=()=>turn(frame+1);
orbit.onpointerdown=e=>{if(e.button!==0||grab)return;orbit.setPointerCapture(e.pointerId);grab=[e.pointerId,e.clientX,frame]};
orbit.onpointermove=e=>{if(grab&&e.pointerId===grab[0])turn(grab[2]+Math.round((e.clientX-grab[1])*18/orbit.clientWidth))};
orbit.onpointerup=e=>{if(grab&&e.pointerId===grab[0]&&Math.abs(e.clientX-grab[1])<4)turn(frame+1);grab=null};
orbit.onpointercancel=orbit.onlostpointercapture=()=>grab=null;
orbit.onkeydown=e=>{
 let v={ArrowRight:frame+1,ArrowUp:frame+1,ArrowLeft:frame-1,ArrowDown:frame-1,Home:0,End:23}[e.key];
 if(v!==undefined){e.preventDefault();turn(v)}
};
const clip=$('clip'),slide=$('slide');
slide.oninput=()=>{clip.style.setProperty('--x',slide.value+'%');slide.setAttribute('aria-valuetext',slide.value+'% nuvola, '+(100-slide.value)+'% AutoCAD')};
const captions={"7":"Est · I portali aggettanti scandiscono il fronte di 50,55 m.","10":"Corte est · Le file di finestre sopra il cortile ribassato.","6":"Coperture · Due file di nove lucernari sul corpo centrale.","8":"Sud · La scala esterna collega i pianerottoli della corte."};
function compare(j){
 selectGroup('[data-side]','side',j);
 setpic($('cloud'),'n'+j);setpic($('line'),'c'+j);
 $('leftView').dataset.open='n'+j;$('rightView').dataset.open='c'+j;
 $('comparetext').textContent=captions[j];
 slide.value=50;slide.oninput()
}
for(const b of all('[data-side]'))b.onclick=()=>compare(b.dataset.side);
compare('7');
for(const area of ['cad2','tavole']){
 function series(v){
  selectGroup('#otn-'+area+' [data-set]','set',v)
  for(const z of all('#otn-'+area+' [data-series]'))z.hidden=z.dataset.series!==v;
 }
 const keys=all('#otn-'+area+' [data-set]');
 for(const b of keys)b.onclick=()=>series(b.dataset.set);
 series(keys[0].dataset.set)
}
const notes={"m1":"Le corti separano i tre corpi. In primo piano si vede il portale dell’ala est.","m2":"Dal lato nord si leggono le diverse altezze dei volumi e i raccordi tra le ali.","m3":"Scala a chiocciola e pianerottolo della corte ovest.","m4":"I diciotto lucernari sono disposti su due file parallele al colmo.","m5":"Portale AP043 sul fronte est. Il vano misura 2,15 × 2,85 m.","m6":"I due balconi triangolari accanto alla pensilina sul fronte nord."};
function model(k){
 selectGroup('[data-sel]','sel',k);$('bshow').dataset.open=k;setpic($('bimImg'),k);$('bnote').textContent=notes[k]
}
for(const b of all('[data-sel]'))b.onclick=()=>model(b.dataset.sel);
model('m1');
function rows(tag,arr){let r=document.createElement('tr');for(const v of arr){const c=document.createElement(tag);c.textContent=v;if(tag==='th')c.scope='col';r.append(c)}return r}
let pos=0,step=6;
function renderTable(){
 const index=$('schedule').selectedIndex,[heads,rs,note]=schedules[index];
 $('atop').replaceChildren(rows('th',heads));
 $('alist').replaceChildren(...rs.slice(pos,pos+step).map(r=>rows('td',r)));
 $('prerow').disabled=pos===0;$('nextrow').disabled=pos+step>=rs.length;
 $('meter').textContent=(pos+1)+'–'+Math.min(pos+step,rs.length)+' di '+rs.length+' righe';
 $('abnote').textContent=note
}
$('schedule').onchange=()=>{pos=0;renderTable()};
$('prerow').onclick=()=>{pos-=step;renderTable()};$('nextrow').onclick=()=>{pos+=step;renderTable()};renderTable();
const groups=[["d7","d8","d10","d11","d6"],["iso","retro","tetto","corte"],["m1","m2","m3","m4","m5","m6"],["b7","b8","b10","b11","b6","b13","b14","b15","b16","b17"],["render","m1","iso"],["n7","c7","n10","c10","n6","c6","n8","c8"]];

let gallery=groups[0],cur=0,scale=1,tx=0,ty=0,last=null,down=null,tap=null;
const clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
let target=null;
const ap=$('ap');
for(const code of Object.keys(apertures))ap.add(new Option(code,code));
function info(){
 const [face,width,height,kind]=apertures[ap.value];
 $('info').textContent=kind+' · '+face.replace('C. ','Centro ')+' · '+width+' × '+height+' m'
}
ap.onchange=info;ap.value='AP043';info();
function drawTarget(w,h,r){
 const mark=$('focusRing');mark.hidden=!target||scale<=1.05||!big.naturalWidth;
 if(mark.hidden)return;
 const [,fx,fy]=target,bw=big.naturalWidth*r*scale,bh=big.naturalHeight*r*scale;
 mark.style.left=(w/2+tx+(fx-.5)*bw)+'px';mark.style.top=(h/2+ty+(fy-.5)*bh)+'px';
 mark.style.width=(.306*bw)+'px';mark.style.height=Math.max(11,bh*.0119)+'px'
}
function centerTarget(){
 const [,fx,fy]=target,w=pane.clientWidth,h=pane.clientHeight;
 const r=Math.min(w/big.naturalWidth,h/big.naturalHeight);
 scale=clamp(Math.min(3950,w*3.1)/(r*big.naturalWidth),1.2,12);
 tx=(.5-fx)*big.naturalWidth*r*scale;ty=(.5-fy)*big.naturalHeight*r*scale;draw()
}
function locate(code){
 const pos=apertures[code][4];
 openView('b'+pos[0]);target=pos.slice();target[1]+=.1455;
 $('vtitle').textContent=code+' · '+$('info').textContent;
 if(big.complete&&big.naturalWidth)centerTarget()
}
$('locate').onclick=()=>locate(ap.value);
function draw(){
 let w=pane.clientWidth,h=pane.clientHeight;
 let r=Math.min(w/(big.naturalWidth||w),h/(big.naturalHeight||h));
 let xx=Math.max(0,((big.naturalWidth||w)*r*scale-w)/2),yy=Math.max(0,((big.naturalHeight||h)*r*scale-h)/2);
 tx=clamp(tx,-xx,xx);ty=clamp(ty,-yy,yy);
 big.style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';pane.classList.toggle('otn-moving',scale>1);
 drawTarget(w,h,r);
 $('fit').textContent=Math.round(100*scale)+'%';$('minus').disabled=scale<=1;$('plus').disabled=scale>=12
}
function zoom(z,x=0,y=0){const prev=scale;scale=clamp(z,1,12);tx=x-(x-tx)*scale/prev;ty=y-(y-ty)*scale/prev;draw()}
function reset(){scale=1;tx=0;ty=0;draw()}
function show(i){
 target=null;
 cur=(i+gallery.length)%gallery.length;
 const k=gallery[cur];pt.clear();last=down=tap=null;
 setpic(big,k);$('vtitle').textContent=names[k];reset()
}
function openView(k,source){
 gallery=source?.dataset.group==='cmp'?groups[5]:groups.find(l=>l.includes(k));if(!gallery)return;
 document.body.classList.add('otn-lock');modal.showModal();show(gallery.indexOf(k));$('closebtn').focus({preventScroll:true})
}
for(const b of all('[data-open]'))b.onclick=()=>openView(b.dataset.open,b);
big.onload=()=>{if(target)centerTarget();else draw()};
modal.onclose=()=>{
 if(modal.open)return;target=null;
 document.body.classList.remove('otn-lock');pt.clear();big.removeAttribute('src');
 if(location.hash.startsWith('#otn-vista-'))history.replaceState(null,'','#campus-germania')
};
$('closebtn').onclick=()=>modal.close();
$('vprev').onclick=()=>show(cur-1);$('vnext').onclick=()=>show(cur+1);$('fit').onclick=reset;
$('plus').onclick=()=>zoom(scale*1.6);$('minus').onclick=()=>zoom(scale/1.6);
window.addEventListener('keydown',e=>{
 if(!modal.open)return;
 if(e.key==='ArrowRight')show(cur+1);else if(e.key==='ArrowLeft')show(cur-1);else if(e.key==='+'||e.key==='=')zoom(scale*1.6);else if(e.key==='-')zoom(scale/1.6);else if(e.key==='0')reset();else return;
 e.preventDefault()
});
function point(e){let r=pane.getBoundingClientRect();return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]}
function pose(){let [a,b]=Array.from(pt.values());if(!a)return null;if(!b)return [a[0],a[1],0];return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]}
pane.addEventListener('wheel',e=>{e.preventDefault();zoom(scale*Math.exp(-e.deltaY*.002),...point(e))},{passive:false});
pane.onpointerdown=e=>{
 if(e.button!==0)return;pane.setPointerCapture(e.pointerId);pt.set(e.pointerId,point(e));last=pose();down=pt.size===1?last:null
};
pane.onpointermove=e=>{
 if(!pt.has(e.pointerId))return;pt.set(e.pointerId,point(e));let n=pose();
 tx+=n[0]-last[0];ty+=n[1]-last[1];
 if(pt.size>1&&last[2]>0)zoom(scale*n[2]/last[2],n[0],n[1]);else draw();last=n
};
pane.onpointerup=e=>{
 if(!pt.has(e.pointerId))return;let [x,y]=point(e);pt.delete(e.pointerId);
 if(down&&!pt.size){
  let dx=x-down[0],dy=y-down[1];
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6&&scale===1)show(cur+(dx<0?1:-1));
  else if(Math.hypot(dx,dy)<8){
   let now=Date.now();
   if(e.pointerType==='mouse'||(tap&&now-tap[0]<360&&Math.hypot(x-tap[1],y-tap[2])<36)){if(scale>1)reset();else zoom(2.6,x,y);tap=null}
   else tap=[now,x,y]
  }
 }
 down=null;last=pose()
};
pane.onpointercancel=e=>{pt.delete(e.pointerId);down=null;last=pose()};window.addEventListener('resize',()=>{if(modal.open)draw()});
function anchor(){
 const prefix='#otn-vista-';
 if(!location.hash.startsWith(prefix))return;
 const k=location.hash.slice(prefix.length);
 const isAP=Object.hasOwn(apertures,k);
 if((!Object.hasOwn(names,k)&&!isAP)||modal.open)return;
 // Il link alla singola tavola rispetta la finestra delle preferenze al primo accesso.
 if(document.querySelector('dialog.ag-consent[open]')){
  document.addEventListener('ag:consentclose',anchor,{once:true});
  return
 }
 root.closest('details').open=true;root.scrollIntoView();
 if(isAP){ap.value=k;info();locate(k)}else openView(k)
}
window.addEventListener('hashchange',anchor);anchor();
$('closebtn').addEventListener('touchend',e=>{
 if(!modal.open||e.changedTouches.length!==1||e.touches.length)return;
 const t=e.changedTouches[0],r=$('closebtn').getBoundingClientRect();
 if(t.clientX>=r.left && t.clientX<=r.right && t.clientY>=r.top && t.clientY<=r.bottom){ e.preventDefault();modal.close() }
},{passive:false});

for(const control of all('.otn-viewfoot button')){
 control.addEventListener('touchend',e=>{
  if(!modal.open||control.disabled||e.touches.length||e.changedTouches.length!==1)return;
  const t=e.changedTouches[0],r=control.getBoundingClientRect();
  if(t.clientX<r.left||t.clientX>r.right||t.clientY<r.top||t.clientY>r.bottom)return;
  if(e.cancelable){e.preventDefault();control.click()}
 },{passive:false})
}
})();
