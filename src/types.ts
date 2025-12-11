/**
 * Resume data types for @khannara/resume-generator
 */

export interface ContactInfo {
  location: string;
  email: string;
  website?: string;
  linkedin?: string;
  github?: string;
  phone?: string;
}

export interface Experience {
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate: string | 'Present';
  highlights: string[];
}

export interface Education {
  degree: string;
  field: string;
  institution: string;
  startDate: string;
  endDate: string;
  gpa?: string;
  honors?: string[];
}

export interface Project {
  name: string;
  description: string;
  highlights?: string[];
  technologies?: string[];
  url?: string;
}

export interface SkillCategory {
  name: string;
  skills: string[];
}

export interface ResumeData {
  name: string;
  title: string;
  contact: ContactInfo;
  summary: string;
  experience: Experience[];
  skills: SkillCategory[];
  education: Education[];
  projects?: Project[];
  certifications?: string[];
}

export interface TemplateOptions {
  primaryColor?: string;
  accentColor?: string;
  fontFamily?: string;
  fontSize?: number;
}
