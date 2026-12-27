/* Nouvelles questions ajoutées chaque jour.
   Format : QP.add('AAAA-MM-JJ',{fr:[[thème,"question|réponse,synonymes|..."],...],en:[...],de:[...],ar:[...]});
   thème = numéro du plateau (0 à 19). Toujours AJOUTER à la fin de ce fichier, ne jamais modifier ni supprimer une ligne existante. */
window.QP={fr:[],en:[],de:[],ar:[]};window.QNEW={d:'',n:0};
QP.add=function(d,o){for(const L in o)(QP[L]=QP[L]||[]).push(...o[L]);QNEW={d:d,n:(o.fr||[]).length}};
