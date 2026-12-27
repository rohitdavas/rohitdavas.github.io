/**
 * Home.js - Main landing page component
 * This component renders the home page with profile information, skills, and work experience
 */
import React, { useState, useEffect, useRef, useCallback, memo, useMemo } from 'react';
import PropTypes from 'prop-types';
import TypingAnimation from '../components/TypingAnimation';
import homeContent from '../data/home-content.json';
import {
  ANIMATION_DURATION,
  PARTICLE_COLORS,
  PARTICLE_CONFIG,
  TRIGGER_ANIMATION_INTERVAL
} from '../constants/animations';
import {
  HomeSection,
  Container,
  HomeGrid,
  Column,
  ProfileSection,
  ProfileInfo,
  ProfileCardContainer,
  ProfileCard,
  ProfileCardInner,
  CardFront,
  CardBack,
  Skills,
  SkillsGroup,
  ParticleContainer,
  Particle,
  SkillItem,
  TagContent,
  SocialLinks,
  SocialLink,
  ResumeLinks,
  ResumeLinkWrapper,
  ResumeLink,
  ResumeTooltip,
  AboutContent,
  EstablishedWork,
  FullScreenImage,
  AboutModal
} from '../styles/HomeStyles';
import { Link } from 'react-router-dom';
import HangingProjects from '../components/HangingProjects';
import openSource from '../data/open-source.json';

/**
 * Creates particle effect configuration
 * @param {number} width - Container width for particle positioning
 * @returns {Object} Particle configuration object
 */
const createParticle = (width) => ({
  left: Math.random() * width,
  top: Math.random() * 20,  // Add some random vertical offset
  size: Math.random() * (PARTICLE_CONFIG.MAX_SIZE - PARTICLE_CONFIG.MIN_SIZE) + PARTICLE_CONFIG.MIN_SIZE,
  color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)]
});

/**
 * Tag Component - Renders interactive skill tags with animation
 */
const Tag = memo(({ children, isPopping }) => {
  const [particles, setParticles] = useState([]);
  const containerRef = useRef(null);

  useEffect(() => {
    if (isPopping && containerRef.current) {
      const width = containerRef.current.offsetWidth;
      setParticles(Array.from({ length: PARTICLE_CONFIG.COUNT }, () => createParticle(width)));
      
      const timer = setTimeout(() => {
        setParticles([]);
      }, ANIMATION_DURATION);
      
      return () => clearTimeout(timer);
    }
  }, [isPopping]);

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <TagContent>{children}</TagContent>
      {
        particles.map((particle, index) => (
          <ParticleContainer key={index}>
            <Particle style={{left: `${particle.left}px`, top: `${particle.top}px`}} color={particle.color} size={particle.size}/>
          </ParticleContainer>
          )
        )
      } 
    </div>
  );
}
);

Tag.propTypes = {
  children: PropTypes.node.isRequired,
  isPopping: PropTypes.bool.isRequired
};

/**
 * SkillWithParticles - Wrapper component for skill tags with particle effects
 */
const SkillWithParticles = memo(({ skill, isPopping }) => {
  const [particles, setParticles] = useState([]);
  const containerRef = useRef(null);

  useEffect(() => {
    if (isPopping && containerRef.current) {
      const width = containerRef.current.offsetWidth;
      const height = containerRef.current.offsetHeight;
      
      // Create particles distributed across the tag width
      const newParticles = Array.from({ length: PARTICLE_CONFIG.COUNT }, () => ({
        left: Math.random() * width,
        top: -5, // Start slightly above the tag
        size: Math.random() * (PARTICLE_CONFIG.MAX_SIZE - PARTICLE_CONFIG.MIN_SIZE) + PARTICLE_CONFIG.MIN_SIZE,
        color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)]
      }));
      
      setParticles(newParticles);
      
      const timer = setTimeout(() => {
        setParticles([]);
      }, ANIMATION_DURATION);
      
      return () => clearTimeout(timer);
    }
  }, [isPopping]);

  return (
    <SkillItem ref={containerRef}>
      {skill}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        {particles.map((particle, index) => (
          <Particle
            key={index}
            style={{
              position: 'absolute',
              left: `${particle.left}px`,
              top: `${particle.top}px`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              background: particle.color,
              borderRadius: '50%'
            }}
          />
        ))}
      </div>
    </SkillItem>
  );
});

SkillWithParticles.propTypes = {
  skill: PropTypes.string.isRequired,
  isPopping: PropTypes.bool.isRequired
};

/**
 * Home Component - Main page component
 */
const Home = () => {
  const [poppingSkills, setPoppingSkills] = useState(new Set());
  const [poppingHobbies, setPoppingHobbies] = useState(new Set());
  const [fullScreenImage, setFullScreenImage] = useState(null);
  const [isAboutExpanded, setIsAboutExpanded] = useState(false);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isAboutExpanded) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isAboutExpanded]);

  // Close expanded about section when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (isAboutExpanded && !e.target.closest('.about-content')) {
        setIsAboutExpanded(false);
      }
    };

    if (isAboutExpanded) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isAboutExpanded]);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setIsAboutExpanded(false);
      }
    };

    if (isAboutExpanded) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isAboutExpanded]);

  const allSkills = useMemo(() => {
    return Object.values(homeContent.skills || {}).flat();
  }, []);

  const allHobbies = useMemo(() => {
    return homeContent.profile.hobbies || [];
  }, []);

  // Randomly trigger animations for skills
  useEffect(() => {
    const triggerRandomAnimation = () => {
      const randomSkill = allSkills[Math.floor(Math.random() * allSkills.length)];
      
      setPoppingSkills(prev => {
        const newSet = new Set(prev);
        newSet.add(randomSkill);
        return newSet;
      });

      setTimeout(() => {
        setPoppingSkills(prev => {
          const newSet = new Set(prev);
          newSet.delete(randomSkill);
          return newSet;
        });
      }, ANIMATION_DURATION);
    };

    const interval = setInterval(triggerRandomAnimation, TRIGGER_ANIMATION_INTERVAL);
    return () => clearInterval(interval);
  }, [allSkills]);

  // Randomly trigger animations for hobbies
  useEffect(() => {
    const triggerRandomAnimation = () => {
      const randomHobby = allHobbies[Math.floor(Math.random() * allHobbies.length)];
      setPoppingHobbies(prev => {
        const newSet = new Set(prev);
        newSet.add(randomHobby);
        return newSet;
      });

      setTimeout(() => {
        setPoppingHobbies(prev => {
          const newSet = new Set(prev);
          newSet.delete(randomHobby);
          return newSet;
        });
      }, ANIMATION_DURATION);
    };

    const interval = setInterval(triggerRandomAnimation, TRIGGER_ANIMATION_INTERVAL);
    return () => clearInterval(interval);
  }, [allHobbies]);

  const handleSkillClick = useCallback((skill) => {
    console.log('Skill clicked:', skill);
    setPoppingSkills(prev => {
      const newSet = new Set(prev);
      newSet.add(skill);
      return newSet;
    });
    
    setTimeout(() => {
      setPoppingSkills(prev => {
        const newSet = new Set(prev);
        newSet.delete(skill);
        return newSet;
      });
    }, ANIMATION_DURATION);
  }, []);

  const handleImageClick = useCallback((imageSrc) => {
    setFullScreenImage(imageSrc);
  }, []);

  return (
    <HomeSection>
      <Container>
        <HomeGrid>
          <Column>
            <ProfileSection>
              <ProfileInfo>
                <h1>{homeContent.profile.name}</h1>
                <p>{homeContent.profile.title}</p>
              </ProfileInfo>
              <ProfileCardContainer>
                <ProfileCard>
                  <ProfileCardInner>
                    <CardFront>
                      <img 
                        src={homeContent.profile.images.front} 
                        alt="Profile"
                        onClick={() => handleImageClick(homeContent.profile.images.front)}
                      />
                    </CardFront>
                    <CardBack>
                      <img 
                        src={homeContent.profile.images.back} 
                        alt="Alternate Profile"
                        onClick={() => handleImageClick(homeContent.profile.images.back)}
                      />
                    </CardBack>
                  </ProfileCardInner>
                </ProfileCard>
              </ProfileCardContainer>
              <SocialLinks>
                <SocialLink href={homeContent.profile.socialLinks.github} target="_blank" rel="noopener noreferrer">
                  <i className="fab fa-github"></i>
                </SocialLink>
                <SocialLink href={homeContent.profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer">
                  <i className="fab fa-linkedin"></i>
                </SocialLink>
                <SocialLink href={homeContent.profile.socialLinks.instagram} target="_blank" rel="noopener noreferrer">
                  <i className="fab fa-instagram"></i>
                </SocialLink>
                <SocialLink as={Link} to="/contact" aria-label="Contact">
                  <i className="fas fa-envelope"></i>
                </SocialLink>
              </SocialLinks>
              <ResumeLinks>
                <ResumeLinkWrapper>
                  <ResumeLink 
                    href={homeContent.profile.resumes["1-page"]} 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <i className="fas fa-file-pdf"></i>
                  </ResumeLink>
                  <ResumeTooltip>1-Page Resume</ResumeTooltip>
                </ResumeLinkWrapper>
                <ResumeLinkWrapper>
                  <ResumeLink 
                    href={homeContent.profile.resumes["2-page"]} 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <i className="fas fa-file-pdf"></i>
                  </ResumeLink>
                  <ResumeTooltip>2-Page Resume</ResumeTooltip>
                </ResumeLinkWrapper>
              </ResumeLinks>
            </ProfileSection>

            <AboutContent 
              className="about-content"
              onClick={() => !isAboutExpanded && setIsAboutExpanded(true)}
            >
              {homeContent.profile.about.map((paragraph, index) => (
                <p key={index} className="truncate">{paragraph}</p>
              ))}
              <div className="hover-instructions">Click to read more</div>
            </AboutContent>

            {isAboutExpanded && (
              <AboutModal>
                <div className="modal-content">
                  <button className="close-button" onClick={() => setIsAboutExpanded(false)}>
                    ×
                  </button>
                  {homeContent.profile.about.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </AboutModal>
            )}
          </Column>

          <Column>
            <Skills>
              <h3>Skills</h3>
              {Object.entries(homeContent.skills).map(([category, skills]) => (
                <SkillsGroup key={category}>
                  <h4>{category}</h4>
                  <ul>
                    {skills.map(skill => (
                      <SkillWithParticles
                        key={skill}
                        skill={skill}
                        isPopping={poppingSkills.has(skill)}
                        onClick={() => handleSkillClick(skill)}
                      />
                    ))}
                  </ul>
                </SkillsGroup>
              ))}
              <SkillsGroup>
                <h4>Hobbies</h4>
                <ul>
                  {allHobbies.map(hobby => (
                    <SkillWithParticles key={hobby} skill={hobby} isPopping={poppingHobbies.has(hobby)} />
                  ))}
                </ul>
              </SkillsGroup>
            </Skills>
          </Column>

          <Column>
            <TypingAnimation />
            <EstablishedWork>
              <h3>Established Work</h3>
              <ul>
                {homeContent.establishedWork.map((work, index) => (
                  <li key={index}>{work}</li>
                ))}
              </ul>
            </EstablishedWork>
          </Column>
        </HomeGrid>
        <HangingProjects
          title="Try my projects"
          projects={[...openSource.featured, ...openSource.more].filter(project => project.icon)}
        />
      </Container>
      {fullScreenImage && (
        <FullScreenImage onClick={() => setFullScreenImage(null)}>
          <img src={fullScreenImage} alt="Full screen view" />
        </FullScreenImage>
      )}
    </HomeSection>
  );
};

export default memo(Home);
