/**
 * Executive Resume Template - Polished design for senior/leadership roles
 * @author Khannara Phay
 * @license MIT
 */

import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Link,
  Svg,
  Path,
  Circle,
  Rect,
} from '@react-pdf/renderer';
import type { ResumeData, TemplateOptions } from '../../../types.js';

// Default colors
const colors = {
  primary: '#1a365d',
  accent: '#2c5282',
  text: '#2d3748',
  textLight: '#4a5568',
  textMuted: '#718096',
  border: '#cbd5e0',
  background: '#f7fafc',
  white: '#ffffff',
  linkedin: '#0077b5',
  github: '#333333',
};

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: colors.text,
    lineHeight: 1.4,
  },
  // Header
  header: {
    marginBottom: 4,
    alignItems: 'center',
  },
  name: {
    fontSize: 26,
    fontFamily: 'Helvetica-Bold',
    color: colors.primary,
    textAlign: 'center',
  },
  titleRow: {
    marginBottom: 12,
    alignItems: 'center',
  },
  title: {
    fontSize: 10,
    color: colors.textLight,
    letterSpacing: 1,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  // Contact rows
  contactContainer: {
    width: '100%',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    paddingVertical: 8,
  },
  contactRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 2,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  contactText: {
    fontSize: 9,
    color: colors.textLight,
    marginLeft: 4,
  },
  contactLink: {
    fontSize: 9,
    color: colors.primary,
    marginLeft: 4,
    textDecoration: 'none',
  },
  contactSeparator: {
    fontSize: 9,
    color: colors.textMuted,
    marginHorizontal: 6,
  },
  // Section
  section: {
    marginTop: 14,
  },
  sectionHeader: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: colors.primary,
    letterSpacing: 2,
    textTransform: 'uppercase',
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
    paddingBottom: 4,
    marginBottom: 10,
  },
  // Summary
  summaryBox: {
    backgroundColor: colors.background,
    padding: 10,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  summaryText: {
    fontSize: 10,
    color: colors.textLight,
    lineHeight: 1.5,
  },
  // Experience
  experienceItem: {
    marginBottom: 12,
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  jobTitle: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: colors.text,
  },
  jobDate: {
    fontSize: 9,
    color: colors.textMuted,
  },
  company: {
    fontSize: 10,
    color: colors.textLight,
    marginBottom: 4,
  },
  bulletList: {
    marginLeft: 12,
  },
  bulletItem: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  bullet: {
    width: 12,
    fontSize: 9,
    color: colors.primary,
  },
  bulletText: {
    flex: 1,
    fontSize: 9,
    color: colors.text,
  },
  // Skills
  skillCategory: {
    flexDirection: 'row',
    marginBottom: 6,
    flexWrap: 'wrap',
  },
  skillLabel: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: colors.white,
    backgroundColor: colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
    marginRight: 6,
  },
  skillText: {
    fontSize: 9,
    color: colors.text,
    flex: 1,
  },
  // Education
  educationItem: {
    marginBottom: 6,
  },
  degree: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: colors.text,
  },
  institution: {
    fontSize: 9,
    color: colors.textLight,
  },
  // Projects
  projectItem: {
    marginBottom: 8,
  },
  projectName: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: colors.primary,
  },
  projectDesc: {
    fontSize: 9,
    color: colors.text,
    marginTop: 2,
  },
  // Footer
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
  },
  footerText: {
    fontSize: 8,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
});

// Icons as SVG components
const LocationIcon = () => (
  <Svg width={10} height={10} viewBox="0 0 24 24">
    <Path
      d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"
      stroke={colors.primary}
      strokeWidth={2}
      fill="none"
    />
    <Circle cx={12} cy={10} r={3} stroke={colors.primary} strokeWidth={2} fill="none" />
  </Svg>
);

const EmailIcon = () => (
  <Svg width={10} height={10} viewBox="0 0 24 24">
    <Rect x={2} y={4} width={20} height={16} rx={2} stroke={colors.primary} strokeWidth={2} fill="none" />
    <Path d="M22 7l-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" stroke={colors.primary} strokeWidth={2} fill="none" />
  </Svg>
);

const WebIcon = () => (
  <Svg width={10} height={10} viewBox="0 0 24 24">
    <Circle cx={12} cy={12} r={10} stroke={colors.primary} strokeWidth={2} fill="none" />
    <Path d="M2 12h20" stroke={colors.primary} strokeWidth={2} fill="none" />
    <Path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" stroke={colors.primary} strokeWidth={2} fill="none" />
  </Svg>
);

const LinkedInIcon = () => (
  <Svg width={10} height={10} viewBox="0 0 24 24">
    <Path
      d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
      fill={colors.linkedin}
    />
  </Svg>
);

const GitHubIcon = () => (
  <Svg width={10} height={10} viewBox="0 0 24 24">
    <Path
      d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"
      fill={colors.github}
    />
  </Svg>
);

interface ExecutiveTemplateProps {
  data: ResumeData;
  options?: TemplateOptions;
}

export const ExecutiveTemplate: React.FC<ExecutiveTemplateProps> = ({ data, options }) => {
  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{data.name}</Text>
        </View>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{data.title}</Text>
        </View>

        <View style={styles.header}>
          {/* Contact Info */}
          <View style={styles.contactContainer}>
            {/* Row 1: Location & Email */}
            <View style={styles.contactRow}>
              <View style={styles.contactItem}>
                <LocationIcon />
                <Text style={styles.contactText}>{data.contact.location}</Text>
              </View>
              <Text style={styles.contactSeparator}>·</Text>
              <View style={styles.contactItem}>
                <EmailIcon />
                <Link src={`mailto:${data.contact.email}`} style={styles.contactLink}>
                  {data.contact.email}
                </Link>
              </View>
            </View>

            {/* Row 2: Website, LinkedIn, GitHub */}
            <View style={styles.contactRow}>
              {data.contact.website && (
                <>
                  <View style={styles.contactItem}>
                    <WebIcon />
                    <Link src={`https://${data.contact.website}`} style={styles.contactLink}>
                      {data.contact.website}
                    </Link>
                  </View>
                  <Text style={styles.contactSeparator}>·</Text>
                </>
              )}
              {data.contact.linkedin && (
                <>
                  <View style={styles.contactItem}>
                    <LinkedInIcon />
                    <Link src={`https://linkedin.com/in/${data.contact.linkedin}`} style={styles.contactLink}>
                      linkedin.com/in/{data.contact.linkedin}
                    </Link>
                  </View>
                  <Text style={styles.contactSeparator}>·</Text>
                </>
              )}
              {data.contact.github && (
                <View style={styles.contactItem}>
                  <GitHubIcon />
                  <Link src={`https://github.com/${data.contact.github}`} style={styles.contactLink}>
                    github.com/{data.contact.github}
                  </Link>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Summary</Text>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryText}>{data.summary}</Text>
          </View>
        </View>

        {/* Experience */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Experience</Text>
          {data.experience.map((exp, index) => (
            <View key={index} style={styles.experienceItem} wrap={false}>
              <View style={styles.jobHeader}>
                <Text style={styles.jobTitle}>{exp.title}</Text>
                <Text style={styles.jobDate}>{exp.startDate} — {exp.endDate}</Text>
              </View>
              <Text style={styles.company}>{exp.company}{exp.location ? ` · ${exp.location}` : ''}</Text>
              <View style={styles.bulletList}>
                {exp.highlights.map((highlight, idx) => (
                  <View key={idx} style={styles.bulletItem}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.bulletText}>{highlight}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>

        {/* Technical Skills */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Technical Skills</Text>
          {data.skills.map((category, index) => (
            <View key={index} style={styles.skillCategory}>
              <Text style={styles.skillLabel}>{category.name}</Text>
              <Text style={styles.skillText}>{category.skills.join(', ')}</Text>
            </View>
          ))}
        </View>

        {/* Education */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Education</Text>
          {data.education.map((edu, index) => (
            <View key={index} style={styles.educationItem}>
              <Text style={styles.degree}>{edu.degree}, {edu.field}</Text>
              <Text style={styles.institution}>{edu.institution} | {edu.startDate} — {edu.endDate}</Text>
            </View>
          ))}
        </View>

        {/* Projects */}
        {data.projects && data.projects.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionHeader}>Projects</Text>
            {data.projects.map((project, index) => (
              <View key={index} style={styles.projectItem}>
                <Text style={styles.projectName}>{project.name}</Text>
                <Text style={styles.projectDesc}>{project.description}</Text>
                {project.highlights && (
                  <View style={styles.bulletList}>
                    {project.highlights.map((highlight, idx) => (
                      <View key={idx} style={styles.bulletItem}>
                        <Text style={styles.bullet}>•</Text>
                        <Text style={styles.bulletText}>{highlight}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>References available upon request</Text>
        </View>
      </Page>
    </Document>
  );
};

export default ExecutiveTemplate;
