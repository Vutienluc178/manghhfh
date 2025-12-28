export enum SlideType {
  WARM_UP = 'WARM_UP',
  KNOWLEDGE = 'KNOWLEDGE',
  PRACTICE = 'PRACTICE',
  APPLICATION = 'APPLICATION'
}

export interface SlideContent {
  title: string;
  body: string; 
  bulletPoints?: string[];
  imageUrl?: string;
  imageCaption?: string;
  question?: string;
  answer?: string; 
  keywords?: string[]; 
}

export interface Slide {
  id: string;
  type: SlideType;
  content: SlideContent;
  notes?: string;
}

export interface PresentationState {
  slides: Slide[];
  currentSlideIndex: number;
  isPresenting: boolean;
  topic: string;
  isGenerating: boolean;
}