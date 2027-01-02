/**
 * La lumière de l'espace abonné suit le vrai soleil du Champsaur, calculé chaque jour (latitude, longitude, date) :
 * aube, jour, coucher, crepuscule, nuit. Posé sur <html data-soleil> avant l'affichage, puis relu chaque minute.
 * Pour essayer une heure : ajouter ?heure=17:10 à l'adresse. Lu par mon-espace.astro et DecorsAbonne.astro.
 */
export const scriptSoleil = `(function(){
var LAT=44.68,LON=6.07,R=Math.PI/180,force=null;
try{force=/^(\\d{1,2}):(\\d{2})$/.exec(new URLSearchParams(location.search).get('heure')||'');}catch(e){}
function paris(d){return new Date(d.toLocaleString('en-US',{timeZone:'Europe/Paris'}));}
function minutes(){var p=paris(new Date());return force?+force[1]*60+ +force[2]:p.getHours()*60+p.getMinutes();}
function soleil(){var d=new Date(),p=paris(d),n=Math.floor((Date.UTC(p.getFullYear(),p.getMonth(),p.getDate())-Date.UTC(p.getFullYear(),0,0))/864e5);
var dec=23.44*R*Math.sin(2*Math.PI*(284+n)/365),B=2*Math.PI*(n-81)/364,eq=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B);
var H=Math.acos((Math.sin(-0.833*R)-Math.sin(LAT*R)*Math.sin(dec))/(Math.cos(LAT*R)*Math.cos(dec)))/R;
var u=new Date(d.toLocaleString('en-US',{timeZone:'UTC'})),decal=Math.round((p-u)/6e4),midi=720-4*LON-eq+decal;
return {lever:midi-4*H,coucher:midi+4*H};}
function maj(){var m=minutes(),s=soleil(),x=m<s.lever-40?'nuit':m<s.lever+75?'aube':m<s.coucher-75?'jour':m<s.coucher+15?'coucher':m<s.coucher+55?'crepuscule':'nuit';
var h=document.documentElement;if(h.dataset.soleil!==x){h.dataset.soleil=x;document.dispatchEvent(new Event('clemi-soleil'));}
window.clemiHeure=Math.floor(m/60);}
maj();setInterval(maj,6e4);document.addEventListener('visibilitychange',maj);
})();`;
