// Enterprise GenAI Learning App JavaScript

class GenAILearningApp {
    constructor() {
        this.totalSections = 6;
        this.completedSections = 0;
        this.totalPoints = 0;
        this.quizAnswers = {
            infrastructure: { correct: 0, answered: false },
            data: { correct: 1, answered: false },
            agent: { correct: 1, answered: false },
            practices: { correct: 1, answered: false }
        };
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.setupIntersectionObserver();
        this.setupSmoothScrolling();
        this.setupExpandableCards();
        this.setupQuizzes();
        this.updateProgress();
        this.animateHeroText();
    }
    
    setupEventListeners() {
        // Navigation active states
        window.addEventListener('scroll', () => {
            this.updateActiveNavItem();
            this.updateNavbarBackground();
        });
        
        // Restart learning button
        window.restartLearning = () => {
            this.resetLearning();
        };
    }
    
    setupIntersectionObserver() {
        const observerOptions = {
            threshold: 0.3,
            rootMargin: '0px 0px -100px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    this.markSectionAsViewed(entry.target);
                }
            });
        }, observerOptions);
        
        document.querySelectorAll('.learning-section').forEach(section => {
            observer.observe(section);
        });
    }
    
    setupSmoothScrolling() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href');
                const targetSection = document.querySelector(targetId);
                
                if (targetSection) {
                    const navbarHeight = 80; // Fixed navbar height
                    const offsetTop = targetSection.offsetTop - navbarHeight;
                    
                    window.scrollTo({
                        top: Math.max(0, offsetTop),
                        behavior: 'smooth'
                    });
                    
                    // Update active nav item immediately
                    document.querySelectorAll('.nav-link').forEach(navLink => {
                        navLink.classList.remove('active');
                    });
                    link.classList.add('active');
                }
            });
        });
    }
    
    setupExpandableCards() {
        document.querySelectorAll('.expandable').forEach(card => {
            const header = card.querySelector('.card-header');
            if (header) {
                header.addEventListener('click', () => {
                    const wasExpanded = card.classList.contains('expanded');
                    card.classList.toggle('expanded');
                    
                    // Award points for exploration only once per card
                    if (!wasExpanded && !card.hasAttribute('data-explored')) {
                        card.setAttribute('data-explored', 'true');
                        this.awardPoints(5);
                    }
                });
            }
        });
    }
    
    setupQuizzes() {
        const quizData = {
            infrastructure: {
                question: "What are the three primary deployment models for GenAI infrastructure?",
                options: [
                    "On-Premises, Cloud-Based Self-Managed, Cloud-Based Hosted API",
                    "Private, Public, Hybrid",
                    "Local, Remote, Distributed",
                    "Traditional, Modern, Future"
                ],
                correct: 0,
                explanation: "The three primary models are On-Premises (Self-Managed LLM), Cloud-Based (Self-Managed LLM), and Cloud-Based (Hosted API LLM), each with different tradeoffs."
            },
            data: {
                question: "What does RAG stand for in the context of GenAI?",
                options: [
                    "Real-time AI Generation",
                    "Retrieval-Augmented Generation",
                    "Rapid Application Growth",
                    "Robust AI Governance"
                ],
                correct: 1,
                explanation: "RAG (Retrieval-Augmented Generation) enhances LLMs by retrieving relevant external documents in real time to produce more accurate responses."
            },
            agent: {
                question: "According to the document, what percentage of human-level performance does the Claude AI Agent Computer Interface achieve?",
                options: [
                    "25%",
                    "14%",
                    "50%",
                    "35%"
                ],
                correct: 1,
                explanation: "The Claude AI Agent Computer Interface achieves only 14% of human-level performance, demonstrating the necessity of human oversight."
            },
            practices: {
                question: "Which is NOT one of the six layers in the GenAI Tech Stack Architecture?",
                options: [
                    "Infrastructure",
                    "Marketing",
                    "Data and Data Pipeline",
                    "Agent and Capability"
                ],
                correct: 1,
                explanation: "The six layers are: Infrastructure, Platform, LLM, Data and Data Pipeline, Agent and Capability, and UI/Application. Marketing is not part of the technical stack."
            }
        };
        
        Object.keys(quizData).forEach(quizId => {
            this.setupQuiz(quizId, quizData[quizId]);
        });
    }
    
    setupQuiz(quizId, quizData) {
        const quizElement = document.querySelector(`[data-quiz="${quizId}"]`);
        if (!quizElement) return;
        
        const options = quizElement.querySelectorAll('.quiz-option');
        const feedback = quizElement.querySelector('.quiz-feedback');
        
        options.forEach((option, index) => {
            option.addEventListener('click', () => {
                if (this.quizAnswers[quizId].answered) return;
                
                this.handleQuizAnswer(quizId, index, quizData, options, feedback);
            });
        });
    }
    
    handleQuizAnswer(quizId, selectedAnswer, quizData, options, feedback) {
        const isCorrect = selectedAnswer === quizData.correct;
        
        // Mark as answered immediately
        this.quizAnswers[quizId].answered = true;
        
        // Update UI immediately
        options.forEach((option, index) => {
            option.disabled = true;
            option.style.pointerEvents = 'none';
            
            if (index === selectedAnswer) {
                option.classList.add('selected');
            }
            if (index === quizData.correct) {
                option.classList.add('correct');
            } else if (index === selectedAnswer && !isCorrect) {
                option.classList.add('incorrect');
            }
        });
        
        // Show feedback immediately
        const feedbackContent = `
            <div class="feedback-result ${isCorrect ? 'correct' : 'incorrect'}">
                <div class="feedback-header">
                    <strong>${isCorrect ? '✅ Correct!' : '❌ Incorrect'}</strong>
                    <span class="points-indicator">${isCorrect ? '+20 Points!' : '+5 Points!'}</span>
                </div>
                <p class="explanation">${quizData.explanation}</p>
                <div class="feedback-footer">
                    ${isCorrect ? 
                        '<p class="points-earned">🎉 Excellent! You earned 20 points!</p>' : 
                        '<p class="points-missed">💪 Good try! You earned 5 points for participating!</p>'
                    }
                </div>
            </div>
        `;
        
        feedback.innerHTML = feedbackContent;
        feedback.classList.remove('hidden');
        
        // Scroll feedback into view
        setTimeout(() => {
            feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
        
        // Award points
        if (isCorrect) {
            this.awardPoints(20);
        } else {
            this.awardPoints(5);
        }
        
        // Check if all quizzes are completed
        setTimeout(() => {
            this.checkCompletion();
        }, 1000);
    }
    
    markSectionAsViewed(section) {
        const sectionId = section.getAttribute('data-section');
        if (sectionId && !section.hasAttribute('data-viewed')) {
            section.setAttribute('data-viewed', 'true');
            this.completedSections++;
            this.awardPoints(10); // Points for section completion
            this.updateProgress();
        }
    }
    
    awardPoints(points) {
        this.totalPoints += points;
        this.updateProgress();
        this.showPointsAnimation(points);
    }
    
    showPointsAnimation(points) {
        const pointsDisplay = document.getElementById('pointsText');
        if (pointsDisplay) {
            // Create floating points animation
            const floatingPoints = document.createElement('div');
            floatingPoints.textContent = `+${points}`;
            floatingPoints.style.cssText = `
                position: fixed;
                top: 20%;
                right: 50px;
                color: var(--color-teal-300);
                font-weight: bold;
                font-size: 1.2em;
                z-index: 9999;
                pointer-events: none;
                animation: floatUp 2s ease-out forwards;
            `;
            
            document.body.appendChild(floatingPoints);
            
            // Remove after animation
            setTimeout(() => {
                if (floatingPoints.parentNode) {
                    floatingPoints.parentNode.removeChild(floatingPoints);
                }
            }, 2000);
            
            // Animate points display
            pointsDisplay.style.transform = 'scale(1.2)';
            pointsDisplay.style.color = 'var(--color-teal-300)';
            
            setTimeout(() => {
                pointsDisplay.style.transform = 'scale(1)';
                pointsDisplay.style.color = 'var(--color-gray-300)';
            }, 500);
        }
    }
    
    updateProgress() {
        const progressFill = document.getElementById('overallProgress');
        const progressText = document.getElementById('progressText');
        const pointsText = document.getElementById('pointsText');
        
        const totalQuizzes = Object.keys(this.quizAnswers).length;
        const completedQuizzes = Object.values(this.quizAnswers).filter(q => q.answered).length;
        
        const sectionProgress = (this.completedSections / this.totalSections) * 60;
        const quizProgress = (completedQuizzes / totalQuizzes) * 40;
        const totalProgress = Math.min(100, sectionProgress + quizProgress);
        
        if (progressFill) {
            progressFill.style.width = `${totalProgress}%`;
        }
        
        if (progressText) {
            progressText.textContent = `${Math.round(totalProgress)}% Complete`;
        }
        
        if (pointsText) {
            pointsText.textContent = `${this.totalPoints} Points Earned`;
        }
    }
    
    updateActiveNavItem() {
        const sections = document.querySelectorAll('.learning-section, #hero');
        const navLinks = document.querySelectorAll('.nav-link');
        
        let current = '';
        const scrollPosition = window.scrollY + 100; // Account for navbar
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionBottom = sectionTop + section.offsetHeight;
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }
    
    updateNavbarBackground() {
        const navbar = document.getElementById('navbar');
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(19, 52, 59, 0.95)';
            navbar.style.backdropFilter = 'blur(20px)';
        } else {
            navbar.style.background = 'rgba(19, 52, 59, 0.8)';
            navbar.style.backdropFilter = 'blur(10px)';
        }
    }
    
    animateHeroText() {
        const animatedTexts = document.querySelectorAll('.animated-text');
        const heroSubtitle = document.querySelector('.hero-subtitle');
        const heroStats = document.querySelector('.hero-stats');
        
        // Reset and animate title texts
        animatedTexts.forEach((text, index) => {
            text.style.opacity = '0';
            text.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                text.style.opacity = '1';
                text.style.transform = 'translateY(0)';
                text.style.transition = 'all 1s ease';
            }, index * 300);
        });
        
        // Animate subtitle
        if (heroSubtitle) {
            heroSubtitle.style.opacity = '0';
            heroSubtitle.style.transform = 'translateY(30px)';
            setTimeout(() => {
                heroSubtitle.style.opacity = '1';
                heroSubtitle.style.transform = 'translateY(0)';
                heroSubtitle.style.transition = 'all 1s ease';
            }, 900);
        }
        
        // Animate stats
        if (heroStats) {
            heroStats.style.opacity = '0';
            heroStats.style.transform = 'translateY(30px)';
            setTimeout(() => {
                heroStats.style.opacity = '1';
                heroStats.style.transform = 'translateY(0)';
                heroStats.style.transition = 'all 1s ease';
            }, 1200);
        }
    }
    
    checkCompletion() {
        const allQuizzesCompleted = Object.values(this.quizAnswers).every(q => q.answered);
        const allSectionsViewed = this.completedSections >= this.totalSections;
        
        if (allQuizzesCompleted && allSectionsViewed) {
            // Show celebration message
            const celebrationMsg = document.createElement('div');
            celebrationMsg.innerHTML = `
                <div style="
                    position: fixed;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    background: rgba(var(--color-teal-800-rgb), 0.95);
                    color: var(--color-cream-100);
                    padding: 2rem;
                    border-radius: 12px;
                    text-align: center;
                    z-index: 10000;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.3);
                ">
                    <div style="font-size: 3rem; margin-bottom: 1rem;">🎉</div>
                    <h2>Congratulations!</h2>
                    <p>You've completed all learning modules!</p>
                    <p><strong>Final Score: ${this.totalPoints} points</strong></p>
                    <button onclick="this.parentElement.parentElement.remove()" style="
                        background: var(--color-teal-300);
                        color: var(--color-slate-900);
                        border: none;
                        padding: 0.5rem 1rem;
                        border-radius: 6px;
                        cursor: pointer;
                        margin-top: 1rem;
                    ">Continue Exploring</button>
                </div>
            `;
            
            document.body.appendChild(celebrationMsg);
            
            setTimeout(() => {
                this.showCompletion();
            }, 3000);
        }
    }
    
    showCompletion() {
        // Hide all sections
        document.querySelectorAll('.learning-section, .hero').forEach(section => {
            section.style.display = 'none';
        });
        
        // Show completion section
        const completionSection = document.getElementById('completion');
        if (completionSection) {
            completionSection.classList.remove('hidden');
            
            // Update completion stats
            const finalScore = document.getElementById('finalScore');
            const quizzesCompleted = document.getElementById('quizzesCompleted');
            
            if (finalScore) {
                finalScore.textContent = this.totalPoints;
            }
            
            if (quizzesCompleted) {
                quizzesCompleted.textContent = Object.values(this.quizAnswers).filter(q => q.answered).length;
            }
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
    
    resetLearning() {
        // Reset all variables
        this.completedSections = 0;
        this.totalPoints = 0;
        Object.keys(this.quizAnswers).forEach(key => {
            this.quizAnswers[key].answered = false;
        });
        
        // Reset UI
        document.querySelectorAll('.learning-section').forEach(section => {
            section.style.display = 'block';
            section.removeAttribute('data-viewed');
            section.classList.remove('visible');
        });
        
        // Reset hero section
        document.querySelector('.hero').style.display = 'flex';
        
        // Hide completion section
        document.getElementById('completion').classList.add('hidden');
        
        // Reset quiz states
        document.querySelectorAll('.quiz-option').forEach(option => {
            option.disabled = false;
            option.style.pointerEvents = 'auto';
            option.classList.remove('selected', 'correct', 'incorrect');
        });
        
        document.querySelectorAll('.quiz-feedback').forEach(feedback => {
            feedback.classList.add('hidden');
            feedback.innerHTML = '';
        });
        
        // Reset expandable cards
        document.querySelectorAll('.expandable').forEach(card => {
            card.classList.remove('expanded');
            card.removeAttribute('data-explored');
        });
        
        // Update progress
        this.updateProgress();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Restart animations
        setTimeout(() => {
            this.animateHeroText();
        }, 500);
    }
}

// Interactive Features
class InteractiveFeatures {
    constructor() {
        this.setupFloatingElements();
        this.setupHoverEffects();
        this.setupClickEffects();
    }
    
    setupFloatingElements() {
        // Add floating animation to images
        document.querySelectorAll('.hero-img, .content-image').forEach(img => {
            img.addEventListener('mouseenter', () => {
                img.style.transform = 'translateY(-5px) scale(1.02)';
                img.style.transition = 'all 0.3s ease';
            });
            
            img.addEventListener('mouseleave', () => {
                img.style.transform = 'translateY(0) scale(1)';
            });
        });
    }
    
    setupHoverEffects() {
        // Add glow effects to important elements
        document.querySelectorAll('.section-icon').forEach(icon => {
            icon.addEventListener('mouseenter', () => {
                icon.style.textShadow = '0 0 20px var(--color-teal-300)';
                icon.style.transform = 'scale(1.1)';
                icon.style.transition = 'all 0.3s ease';
            });
            
            icon.addEventListener('mouseleave', () => {
                icon.style.textShadow = 'none';
                icon.style.transform = 'scale(1)';
            });
        });
    }
    
    setupClickEffects() {
        // Add ripple effects to buttons and cards
        document.querySelectorAll('.content-card, .quiz-option').forEach(element => {
            element.addEventListener('click', function(e) {
                const ripple = document.createElement('div');
                ripple.classList.add('ripple');
                
                const rect = this.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                ripple.style.width = ripple.style.height = size + 'px';
                ripple.style.left = x + 'px';
                ripple.style.top = y + 'px';
                
                this.appendChild(ripple);
                
                setTimeout(() => {
                    ripple.remove();
                }, 600);
            });
        });
    }
}

// Progress Visualization
class ProgressVisualization {
    constructor() {
        this.setupProgressAnimations();
    }
    
    setupProgressAnimations() {
        // Animate progress bars when they come into view
        const progressBars = document.querySelectorAll('.progress-fill');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const progressBar = entry.target;
                    const targetWidth = progressBar.style.width;
                    progressBar.style.width = '0%';
                    
                    setTimeout(() => {
                        progressBar.style.width = targetWidth;
                    }, 200);
                }
            });
        });
        
        progressBars.forEach(bar => observer.observe(bar));
    }
}

// Accessibility Features
class AccessibilityFeatures {
    constructor() {
        this.setupKeyboardNavigation();
        this.setupFocusManagement();
        this.setupScreenReaderSupport();
    }
    
    setupKeyboardNavigation() {
        // Add keyboard support for expandable cards
        document.querySelectorAll('.expandable .card-header').forEach(header => {
            header.setAttribute('tabindex', '0');
            header.setAttribute('role', 'button');
            
            header.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    header.click();
                }
            });
        });
        
        // Add keyboard support for quiz options
        document.querySelectorAll('.quiz-option').forEach(option => {
            option.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    option.click();
                }
            });
        });
    }
    
    setupFocusManagement() {
        // Improve focus visibility
        const focusableElements = document.querySelectorAll(
            'a, button, [tabindex], input, select, textarea, [contenteditable]'
        );
        
        focusableElements.forEach(element => {
            element.addEventListener('focus', () => {
                element.style.outline = '2px solid var(--color-teal-300)';
                element.style.outlineOffset = '2px';
            });
            
            element.addEventListener('blur', () => {
                element.style.outline = '';
                element.style.outlineOffset = '';
            });
        });
    }
    
    setupScreenReaderSupport() {
        // Add ARIA labels and descriptions
        document.querySelectorAll('.quiz-option').forEach((option, index) => {
            option.setAttribute('aria-label', `Quiz option ${index + 1}`);
        });
        
        document.querySelectorAll('.progress-fill').forEach(fill => {
            fill.setAttribute('role', 'progressbar');
            fill.setAttribute('aria-valuemin', '0');
            fill.setAttribute('aria-valuemax', '100');
        });
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    // Initialize main app
    const app = new GenAILearningApp();
    
    // Initialize interactive features
    const interactiveFeatures = new InteractiveFeatures();
    
    // Initialize progress visualization
    const progressVisualization = new ProgressVisualization();
    
    // Initialize accessibility features
    const accessibilityFeatures = new AccessibilityFeatures();
    
    // Add additional styles
    const style = document.createElement('style');
    style.textContent = `
        .ripple {
            position: absolute;
            border-radius: 50%;
            background: rgba(var(--color-teal-300-rgb), 0.4);
            transform: scale(0);
            animation: ripple 0.6s linear;
            pointer-events: none;
            z-index: 1;
        }
        
        @keyframes ripple {
            to {
                transform: scale(2);
                opacity: 0;
            }
        }
        
        @keyframes floatUp {
            0% {
                opacity: 1;
                transform: translateY(0);
            }
            100% {
                opacity: 0;
                transform: translateY(-50px);
            }
        }
        
        .feedback-result {
            text-align: left;
            padding: var(--space-16);
        }
        
        .feedback-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: var(--space-12);
        }
        
        .points-indicator {
            background: var(--color-teal-300);
            color: var(--color-slate-900);
            padding: var(--space-4) var(--space-8);
            border-radius: var(--radius-full);
            font-size: var(--font-size-sm);
            font-weight: var(--font-weight-bold);
        }
        
        .explanation {
            margin: var(--space-12) 0;
            padding: var(--space-12);
            background: rgba(var(--color-slate-900-rgb), 0.3);
            border-radius: var(--radius-base);
            border-left: 4px solid var(--color-teal-300);
        }
        
        .feedback-result.correct {
            border: 1px solid var(--color-success);
            background: rgba(var(--color-success-rgb), 0.1);
        }
        
        .feedback-result.incorrect {
            border: 1px solid var(--color-error);
            background: rgba(var(--color-error-rgb), 0.1);
        }
        
        .points-earned {
            color: var(--color-success);
            font-weight: var(--font-weight-bold);
            margin: 0;
            text-align: center;
            padding: var(--space-8);
            background: rgba(var(--color-success-rgb), 0.1);
            border-radius: var(--radius-base);
        }
        
        .points-missed {
            color: var(--color-warning);
            font-weight: var(--font-weight-bold);
            margin: 0;
            text-align: center;
            padding: var(--space-8);
            background: rgba(var(--color-warning-rgb), 0.1);
            border-radius: var(--radius-base);
        }
        
        .feedback-footer {
            margin-top: var(--space-12);
        }
        
        .content-card, .quiz-option {
            position: relative;
            overflow: hidden;
        }
    `;
    document.head.appendChild(style);
    
    console.log('🚀 Enterprise GenAI Learning App initialized successfully!');
});