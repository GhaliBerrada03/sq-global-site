"use client";
import {useRef,useState} from "react";

const TEL=["06 61 42 69 10","06 60 14 41 00","06 61 21 14 20"], MAILS=["seqqaoui.ismail@gmail.com","bersouf69@gmail.com"];
const intl=t=>"212"+t.replace(/\s/g,"").slice(1);
// Pour ajouter une photo : [fichier, titre, catégorie]
const PHOTOS=[
["villa-piscine-verte","Villa et piscine","Réalisations"],["riad-piscine","Riad avec piscine","Réalisations"],
["villa-piscine-jardin","Piscine et jardin","Réalisations"],["riad-galerie","Galerie de riad","Réalisations"],
["cuisine","Cuisine aménagée","Réalisations"],["riad-patio","Patio de riad","Chantiers"],["riad-facade","Façade sur patio","Chantiers"],
["camp-desert","Bassins et tentes","Chantiers"],["coffrage","Coffrage de dalle","Chantiers"],["villa-structure","Structure de villa","Chantiers"],
["villa-murs","Élévation des murs","Chantiers"],["gros-oeuvre-maison","Gros œuvre","Chantiers"],["piscine-revetement","Pose du revêtement","Chantiers"],
["piscine-technique","Réseaux de piscine","Chantiers"],["piscine-demolition","Démolition de piscine","Chantiers"],
["extension-toit","Extension en toiture","Conception"],["plan-3d","Plan 3D d'une villa","Conception"]];
const POLES=[
["Sous-sol et terrassement","Creusement de sous-sol, terrassement général, fouilles, démolition et évacuation des gravats.","pole-1-presentation","Pôle 1"],
["Construction de tous types de bâtiments","Gros œuvre, fondations, structures, villas, immeubles, riads, locaux professionnels, bâtiments industriels, piscines et rénovation.","pole-2-presentation","Pôle 2"],
["Aménagement intérieur et extérieur","Plans et rendus 3D, aménagement complet, peinture, enduits, micro-ciment, plafonds, boiseries, revêtements et jardins.","pole-3-presentation","Pôle 3"],
["Équipements CHR : cuisine, froid et inox","Conception et équipement de cuisines professionnelles, chambres froides, inox sur mesure, installation et mise en service.","pole-4-presentation","Pôle 4"],
["Installations techniques","Climatisation, plomberie, électricité, gaz et extraction.","piscine-technique","Pôle 5"]];
const STEPS=[["Étude et plan 3D","Visite, besoins et projet dessiné."],["Devis détaillé","Chiffrage clair, poste par poste."],["Réalisation","Travaux menés par nos équipes."],["Suivi de chantier","Ajustements en continu."],["Livraison","Contrôle final et remise du projet."]];

export default function Page(){
  const [cat,setCat]=useState("Tout"),[zoom,setZoom]=useState(null),[muted,setMuted]=useState(true);
  const video=useRef(null);
  const sound=()=>{video.current.muted=!muted;video.current.play();setMuted(!muted)};
  return(<>
  <header><a href="#top" className="brand"><img src="/images/logo-transparent.png" alt="SQ Global Équipement"/></a>
    <nav><a href="#metiers">Métiers</a><a href="#projets">Projets</a><a href="#contact" className="btn">Nous contacter</a></nav></header>
  <main id="top">
    <div className="hero">
      <div className="intro"><span className="eyebrow">Marrakech · Construction · Aménagement</span>
        <h1>SQ Global<br/>Équipement</h1>
        <p className="lead">Construire des lieux qui ont du caractère. Villas, riads, piscines et espaces professionnels, du premier plan aux finitions.</p>
        <div className="row"><a className="btn solid" href="#contact">Demander un devis</a><a className="btn" href="#projets">Voir nos projets</a></div>
      </div>
      <img src="/images/plan-3d.webp" alt="Plan 3D de villa"/>
    </div>
    <section className="film">
      <div><h2>L’entreprise en vidéo</h2><button className="btn" onClick={sound}>{muted?"Activer le son":"Couper le son"}</button></div>
      <video ref={video} src="/videos/pub.mp4" autoPlay muted loop playsInline controls/>
    </section>
    <section id="metiers"><span className="eyebrow">01 / Nos expertises</span><h2>Ce que nous faisons</h2>
      <div className="poles">{POLES.map(([t,d,image,label])=><article key={t}><img className="pole-photo" src={`/images/${image}.webp`} alt={`${label} — ${t}`}/><div className="pole-copy"><h3>{t}</h3><p>{d}</p><a href="#projets" aria-label={`Voir les projets liés à ${t}`}>Voir les projets <span aria-hidden="true">↗</span></a></div></article>)}</div></section>
    <section id="projets"><span className="eyebrow">02 / Sélection de chantiers</span><h2>Nos projets</h2>
      <div className="row">{["Tout","Réalisations","Chantiers","Conception"].map(c=><button key={c} className={"btn"+(cat===c?" solid":"")} aria-pressed={cat===c} onClick={()=>setCat(c)}>{c}</button>)}</div>
      <div className="grid">{PHOTOS.filter(p=>cat==="Tout"||p[2]===cat).map(([f,t])=>
        <button key={f} onClick={()=>setZoom([f,t])}><img loading="lazy" src={`/images/${f}.webp`} alt={t}/><span>{t}</span></button>)}</div></section>
    <section className="process"><span className="eyebrow">03 / Notre méthode</span><h2>Du premier échange à la livraison</h2>
      <ol>{STEPS.map(([t,d],i)=><li key={t}><span className="step-number">{String(i+1).padStart(2,"0")}</span><h3>{t}</h3><p>{d}</p></li>)}</ol></section>
    <section id="contact" className="contact"><span className="eyebrow">04 / Contact</span><h2>Parlons de votre projet</h2>
      <div className="managers"><p><strong>Ismail Seqqaoui</strong><span>Gérant</span></p><p><strong>Soufiane Berrada</strong><span>Gérant</span></p></div>
      <div className="row">{TEL.map(t=><a key={t} className="btn solid contact-link" href={`tel:+${intl(t)}`}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6.6 3.8 9.2 3l2.1 4.7-1.7 1.5a15 15 0 0 0 5.2 5.2l1.5-1.7 4.7 2.1-.8 2.6a2 2 0 0 1-2.2 1.4A17.8 17.8 0 0 1 5.2 6a2 2 0 0 1 1.4-2.2Z"/></svg>{t}</a>)}
        <a className="btn contact-link" href={`https://wa.me/${intl(TEL[0])}`}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 11.6a8 8 0 0 1-11.8 7L4 20l1.4-4A8 8 0 1 1 20 11.6Z"/><path d="M9 8.5c.3-.7.6-.7 1-.7h.4c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4 0 .6a7 7 0 0 0 2.3 2c.3.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .6-.3 1.3-.8 1.6-.5.4-1.1.5-1.8.3a9.5 9.5 0 0 1-4-2.5 9 9 0 0 1-2-3c-.3-.8-.1-1.3.2-1.7Z"/></svg>WhatsApp</a></div>
      {MAILS.map(email=><p key={email}><a className="contact-link" href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent("Demande de devis")}`} target="_blank" rel="noreferrer"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3.5 6.5A2.5 2.5 0 0 1 6 4h12a2.5 2.5 0 0 1 2.5 2.5v11A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5v-11Z"/><path d="m4.5 6 7.5 6 7.5-6"/></svg>{email}</a></p>)}
      <p>Bureau N°1 RDC, Ensemble Dar El Hamra 3, Imm. B, Av. Allal El Fassi, Marrakech</p></section>
  </main>
  <footer>© 2026 SQ Global Équipement</footer>
  {zoom&&<div className="zoom" role="dialog" aria-label={zoom[1]} onClick={()=>setZoom(null)}><img src={`/images/${zoom[0]}.webp`} alt={zoom[1]}/><button className="btn" autoFocus>Fermer</button></div>}
  </>)
}







