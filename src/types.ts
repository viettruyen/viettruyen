export interface Topic {
  id: string;
  title: string;
  genre: string;
  brief: string;
}

export interface Scene {
  text: string;
  characters: string[];
}

export interface CharacterDna {
  name: string;
  profile: string;
}

export interface ObjectDna {
  name: string;
  description: string;
}

export interface SettingDna {
  name: string;
  description: string;
}

export interface DnaDatabase {
  characters: CharacterDna[];
  objects: ObjectDna[];
  settings: SettingDna[];
}

export interface Story {
  id: string;
  title: string;
  genre: string;
  story: string;
  scenes?: Scene[];
  dna?: DnaDatabase;
  prompts?: { sceneIndex: number; prompt: string }[];
  youtubeDesc?: string;
  createdAt: string;
}
