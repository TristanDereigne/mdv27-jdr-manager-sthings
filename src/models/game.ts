export interface Campagne {
    id: string;
    idMJ: string;
    etat: string;
    description: string;
    commentaire: string;
    listeChapitres: string[];
    listeJoueurs: string[];
    nom: string;
}

export interface Chapitre {
    id: string;
    listeQuetes: string[];
    etat: string;
    nom: string;
    description: string;
    commentaire: string;
    mdpActivation: string;
    mdpResolution: string;
    listeObjetsActivation: string[];
    listeRecompenses: string[];
    hidden: boolean;
}

export interface Quete {
    id: string;
    etat: string;
    description: string;
    nom: string;
    lieu: string;
    commentaire: string;
    mdpActivation: string;
    mdpResolution: string;
    listeRecompenses: string[];
    idQueteMaitre: string | null;
    hidden: boolean;
}

export interface Joueur {
    id: string;
    etat: string;
    commentaire: string;
    pseudoPerso: string;
    age: number;
    description: string;
    pointDeVie: number;
    listeObjet: string[];
    idLieu: string;
}

export interface MJ {
    id: string;
    pseudoPerso: string;
    description: string;
}

export interface PNJ { id: string; nom: string; description: string; commentaire: string; hidden: boolean; }
export interface Objet { id: string; nom: string; description: string; commentaire: string; hidden: boolean; }
export interface Indice { id: string; nom: string; text: string; commentaire: string; hidden: boolean; }
export interface Lieu { id: string; nom: string; description: string; commentaire: string; hidden: boolean; }