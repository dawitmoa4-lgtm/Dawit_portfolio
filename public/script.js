
// Select HTML Elements
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

// Mobile Menu Toggle
menuToggle.addEventListener('click', () => {

    navLinks.classList.toggle('active');

    // Change menu icon
    if (navLinks.classList.contains('active')) {
        menuToggle.textContent = '✕';
    } else {
        menuToggle.textContent = '☰';
    }

});

// Close menu after clicking a link
const links = document.querySelectorAll('.nav-links a');

links.forEach(link => {

    link.addEventListener('click', () => {

        navLinks.classList.remove('active');
        menuToggle.textContent = '☰';

    });

});

console.log('Dawit Portfolio JavaScript Loaded Successfully!');

// Automatically display current year

const yearElement = document.getElementById('currentYear');

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

console.log('Contact section loaded successfully!');


const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

if (contactForm) {
    contactForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            subject: document.getElementById('subject').value.trim(),
            message: document.getElementById('message').value.trim()
        };

        const submitButton = contactForm.querySelector('button[type="submit"]');

        try {
            submitButton.disabled = true;
            submitButton.textContent = 'Sending...';
            formStatus.textContent = 'Sending your message...';

            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to send message.');
            }

            formStatus.textContent = result.message;
            formStatus.style.color = 'green';

            contactForm.reset();

        } catch (error) {
            formStatus.textContent = error.message;
            formStatus.style.color = 'red';

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'Send Message';
        }
    });
}

// =================================
// ABOUT SCROLL REVEAL ANIMATION
// =================================

document.addEventListener('DOMContentLoaded', function () {

    const revealElements = document.querySelectorAll('.reveal');

    const observer = new IntersectionObserver(
        function (entries, observer) {

            entries.forEach(function (entry) {

                if (entry.isIntersecting) {
                    entry.target.classList.add('show');

                    observer.unobserve(entry.target);
                }

            });

        },
        {
            threshold: 0.15
        }
    );

    revealElements.forEach(function (element) {
        observer.observe(element);
    });

});
// TYPEWRITER ANIMATION

document.addEventListener('DOMContentLoaded', function () {

    const typingElement = document.querySelector('.typing-text');

    if (!typingElement) return;

    const words = [
        'Computer Science Student',
        'Software Developer',
        'Web Developer',
        'Technology Enthusiast'
        
    ];

    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function typeEffect() {

        const currentWord = words[wordIndex];

        if (!deleting) {
            typingElement.textContent =
                currentWord.substring(0, charIndex + 1);

            charIndex++;

            if (charIndex === currentWord.length) {
                deleting = true;
                setTimeout(typeEffect, 1500);
                return;
            }

        } else {
            typingElement.textContent =
                currentWord.substring(0, charIndex - 1);

            charIndex--;

            if (charIndex === 0) {
                deleting = false;
                wordIndex = (wordIndex + 1) % words.length;
            }
        }

        setTimeout(typeEffect, deleting ? 60 : 100);
    }

    typeEffect();

});

// ABOUT PARAGRAPH TYPEWRITER

document.addEventListener('DOMContentLoaded', function () {

    const aboutText = document.querySelector('.about-typing');

    if (!aboutText) return;

    const text = `I am a final-year Computer Science student at Ambo University.

I am passionate about Software Development, Web Development and Technology.

I enjoy creating modern and useful digital solutions and solving real-world problems through technology.`;

    let index = 0;

    function typeAboutText() {

        if (index < text.length) {
            aboutText.textContent += text.charAt(index);
            index++;

            setTimeout(typeAboutText, 35);
        } else {
            setTimeout(function () {
                aboutText.textContent = '';
                index = 0;
                typeAboutText();
            }, 2500);
        }
    }

    typeAboutText();

});

// LOAD PROFILE IMAGE ON PUBLIC WEBSITE

document.addEventListener('DOMContentLoaded', async () => {

    const profileImage = document.getElementById('publicProfileImage');
    const placeholder = document.getElementById('defaultProfilePlaceholder');

    if (!profileImage) return;

    try {
        const response = await fetch('/api/profile');
        const data = await response.json();

        if (data.success && data.profile && data.profile.profile_image) {

            profileImage.src = data.profile.profile_image;

            profileImage.onload = () => {
                profileImage.style.display = 'block';

                if (placeholder) {
                    placeholder.style.display = 'none';
                }
            };
        }

    } catch (error) {
        console.error('Public profile loading error:', error);
    }

});

// ======================================
// DYNAMIC HOME AND ABOUT PROFILE
// ======================================

document.addEventListener('DOMContentLoaded', async () => {

    try {

        const response = await fetch('/api/profile');
        const data = await response.json();

        if (!data.success || !data.profile) {
            return;
        }

        const profile = data.profile;

        // HOME SECTION
        const homeFullName = document.getElementById('homeFullName');
        const homeTitle = document.getElementById('homeTitle');
        const homeBiography = document.getElementById('homeBiography');

        // ABOUT SECTION
        const aboutFullName = document.getElementById('aboutFullName');
        const aboutTitle = document.getElementById('aboutTitle');
        const aboutBiography = document.getElementById('aboutBiography');

        if (homeFullName && profile.full_name) {
            homeFullName.textContent = profile.full_name;
        }

        if (homeTitle && profile.title) {
            homeTitle.textContent = profile.title;
        }

        if (homeBiography && profile.home_intro) {
            homeBiography.textContent = profile.home_intro;
        }

        if (aboutFullName && profile.full_name) {
            aboutFullName.textContent = "I'm " + profile.full_name;
        }

        if (aboutTitle && profile.title) {
            aboutTitle.textContent = profile.title;
        }

       
// ABOUT BIOGRAPHY TYPING EFFECT
if (aboutBiography && profile.biography) {

    const biographyText = profile.biography;

    aboutBiography.textContent = '';

    let index = 0;

    function typeBiography() {

        if (index < biographyText.length) {

            aboutBiography.textContent += biographyText.charAt(index);

            index++;

            setTimeout(typeBiography, 30);
        }
    }

    typeBiography();
}


        // PROFILE IMAGE
        const publicProfileImage =
            document.getElementById('publicProfileImage');

        const defaultPlaceholder =
            document.getElementById('defaultProfilePlaceholder');

        if (publicProfileImage && profile.profile_image) {

            publicProfileImage.src = profile.profile_image;

            publicProfileImage.onload = () => {
                publicProfileImage.style.display = 'block';

                if (defaultPlaceholder) {
                    defaultPlaceholder.style.display = 'none';
                }
            };
        }

    } catch (error) {

        console.error('Public profile loading error:', error);

    }

});

// ======================================
// DYNAMIC EDUCATION SECTION
// ======================================

document.addEventListener('DOMContentLoaded', async () => {

    const educationContainer =
        document.getElementById('educationContainer');

    if (!educationContainer) return;

    try {

        const response = await fetch('/api/education');
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error('Failed to load education.');
        }

        educationContainer.innerHTML = '';

        if (!data.education || data.education.length === 0) {

            educationContainer.innerHTML =
                '<p>No education information available.</p>';

            return;
        }

        data.education.forEach(education => {

            const card = document.createElement('div');
            card.className = 'education-card';

            const icon = document.createElement('div');
            icon.className = 'education-icon';
            icon.textContent = '🎓';

            const institution = document.createElement('h3');
            institution.textContent = education.institution || '';

            const department = document.createElement('p');
            department.textContent = education.department || '';

            const qualification = document.createElement('p');
            qualification.textContent = education.qualification || '';

            const years = document.createElement('span');

            const startYear = education.start_year || '';
            const endYear = education.end_year || '';

            years.textContent = startYear || endYear
                ? `${startYear} - ${endYear || 'Present'}`
                : '';

            card.appendChild(icon);
            card.appendChild(institution);
            card.appendChild(department);
            card.appendChild(qualification);
            card.appendChild(years);

            educationContainer.appendChild(card);

        });

    } catch (error) {

        console.error('Education loading error:', error);

        educationContainer.innerHTML =
            '<p>Unable to load education information.</p>';

    }

});

// ======================================
// DYNAMIC SKILLS SECTION
// ======================================

document.addEventListener('DOMContentLoaded', async () => {

    const skillsContainer =
        document.getElementById('skillsContainer');

    if (!skillsContainer) return;

    // Skill icons
    const skillIcons = {
        html: 'fab fa-html5',
        css: 'fab fa-css3-alt',
        javascript: 'fab fa-js',
        js: 'fab fa-js',
        node: 'fab fa-node-js',
        express: 'fas fa-server',
        mysql: 'fas fa-database',
        database: 'fas fa-database',
        php: 'fab fa-php',
        python: 'fab fa-python',
        default: 'fas fa-code'
    };

    try {

        const response = await fetch('/api/skills');
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error('Failed to load skills.');
        }

        skillsContainer.innerHTML = '';

        if (!data.skills || data.skills.length === 0) {

            skillsContainer.innerHTML =
                '<p>No skills available.</p>';

            return;
        }

        data.skills.forEach(skill => {

            const card = document.createElement('div');
            card.className = 'skill-card';

            const iconContainer = document.createElement('div');
            iconContainer.className = 'skill-icon';

            const skillName = (skill.skill_name || '').toLowerCase();

            let iconClass = skillIcons.default;

            for (const key in skillIcons) {
                if (key !== 'default' && skillName.includes(key)) {
                    iconClass = skillIcons[key];
                    break;
                }
            }

            const icon = document.createElement('i');
            icon.className = iconClass;

            iconContainer.appendChild(icon);

            const heading = document.createElement('h3');
            heading.textContent = skill.skill_name || '';

            const description = document.createElement('p');
            description.textContent = skill.category || 'Technical Skill';

            const level = document.createElement('span');
            level.className = 'skill-level';
            level.textContent = skill.skill_level || '';

            card.appendChild(iconContainer);
            card.appendChild(heading);
            card.appendChild(description);
            card.appendChild(level);

            skillsContainer.appendChild(card);

        });

    } catch (error) {

        console.error('Skills loading error:', error);

        skillsContainer.innerHTML =
            '<p>Unable to load skills.</p>';

    }

});

// LOAD PROJECTS FROM DATABASE
document.addEventListener('DOMContentLoaded', async () => {
    const projectsContainer = document.getElementById('projectsContainer');

    if (!projectsContainer) return;

    try {
        const response = await fetch('/api/projects');
        const data = await response.json();

        if (!data.success || !data.projects || data.projects.length === 0) {
            projectsContainer.innerHTML =
                '<p class="loading-message">No projects available yet.</p>';
            return;
        }

        projectsContainer.innerHTML = data.projects.map(project => `
            <div class="project-card">

                <div class="project-icon">💻</div>

                <h3>${escapeHTML(project.title)}</h3>

                <p>${escapeHTML(project.description || '')}</p>

                <span>${escapeHTML(project.technologies || '')}</span>

                <div class="project-links">
                    ${project.github_link ? `
                        <a href="${escapeHTML(project.github_link)}"
                           target="_blank" rel="noopener noreferrer">
                            <i class="fab fa-github"></i> GitHub
                        </a>
                    ` : ''}

                    ${project.live_link ? `
                        <a href="${escapeHTML(project.live_link)}"
                           target="_blank" rel="noopener noreferrer">
                            <i class="fas fa-external-link-alt"></i> Live Demo
                        </a>
                    ` : ''}
                </div>

            </div>
        `).join('');

    } catch (error) {
        console.error('Projects Loading Error:', error);
        projectsContainer.innerHTML =
            '<p>Unable to load projects. Please try again later.</p>';
    }
});

// Prevent HTML injection
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);
}

// LOAD SERVICES FROM DATABASE
document.addEventListener('DOMContentLoaded', async () => {
    const servicesContainer = document.getElementById('servicesContainer');

    if (!servicesContainer) return;

    try {
        const response = await fetch('/api/services');
        const data = await response.json();

        if (!data.success || !data.services || data.services.length === 0) {
            servicesContainer.innerHTML =
                '<p class="loading-message">No services available yet.</p>';
            return;
        }

        servicesContainer.innerHTML = data.services.map(service => `
            <div class="service-card">

                <div class="service-icon">💻</div>

                <h3>${escapeHTML(service.title)}</h3>

                <p>${escapeHTML(service.description || '')}</p>

            </div>
        `).join('');

    } catch (error) {
        console.error('Services Loading Error:', error);

        servicesContainer.innerHTML =
            '<p>Unable to load services. Please try again later.</p>';
    }
});

// LOAD EXPERIENCE FROM DATABASE
document.addEventListener('DOMContentLoaded', async () => {
    const experienceContainer = document.getElementById('experienceContainer');

    if (!experienceContainer) return;

    try {
        const response = await fetch('/api/experience');
        const data = await response.json();

        if (!data.success || !data.experience || data.experience.length === 0) {
            experienceContainer.innerHTML =
                '<p class="loading-message">No experience available yet.</p>';
            return;
        }

        experienceContainer.innerHTML = data.experience.map(item => `
            <div class="experience-card">

                <div class="experience-icon">💼</div>

                <h3>${escapeHTML(item.position || '')}</h3>

                <h4>${escapeHTML(item.company || '')}</h4>

                <p>${escapeHTML(item.description || '')}</p>

                <span>
                    ${escapeHTML(item.start_date || '')}
                    -
                    ${escapeHTML(item.end_date || 'Present')}
                </span>

            </div>
        `).join('');

    } catch (error) {
        console.error('Experience Loading Error:', error);

        experienceContainer.innerHTML =
            '<p>Unable to load experience.</p>';
    }
});


// LOAD CERTIFICATES FROM DATABASE
document.addEventListener('DOMContentLoaded', async () => {
    const certificatesContainer =
        document.getElementById('certificatesContainer');

    if (!certificatesContainer) return;

    try {
        const response = await fetch('/api/certificates');
        const data = await response.json();

        if (!data.success || !data.certificates ||
            data.certificates.length === 0) {
            certificatesContainer.innerHTML =
                '<p>No certificates available yet.</p>';
            return;
        }

        certificatesContainer.innerHTML = data.certificates.map(item => `
            <div class="certificate-card">

                <div class="certificate-icon">🏆</div>

                <h3>${escapeHTML(item.title || '')}</h3>

                <p>${escapeHTML(item.issuer || '')}</p>

                <span>${escapeHTML(item.issue_date || '')}</span>

                ${item.certificate_file ? `
                    <a href="${item.certificate_file.startsWith('/uploads/')
    ? item.certificate_file
    : '/uploads/' + item.certificate_file.replace(/^\/+/, '')}"
   target="_blank" rel="noopener noreferrer"
   class="certificate-link">
    <i class="fas fa-eye"></i> View Certificate
</a>
                ` : ''}

            </div>
        `).join('');

    } catch (error) {
        console.error('Certificates Loading Error:', error);

        certificatesContainer.innerHTML =
            '<p>Unable to load certificates.</p>';
    }
});

// LOAD SOCIAL LINKS FROM DATABASE
document.addEventListener('DOMContentLoaded', async () => {
    const socialContainer =
        document.getElementById('socialLinksContainer');

    if (!socialContainer) return;

    try {
        const response = await fetch('/api/social-links');
        const data = await response.json();

        if (!data.success || !data.socialLinks ||
            data.socialLinks.length === 0) {
            socialContainer.innerHTML =
                '<p>No social links available.</p>';
            return;
        }

        const socialIcons = {
            email: 'fas fa-envelope',
            telegram: 'fab fa-telegram',
            facebook: 'fab fa-facebook-f',
            youtube: 'fab fa-youtube',
            instagram: 'fab fa-instagram',
            linkedin: 'fab fa-linkedin-in',
            github: 'fab fa-github',
            twitter: 'fab fa-x-twitter',
            whatsapp: 'fab fa-whatsapp'
        };

        socialContainer.innerHTML = data.socialLinks.map(item => {
            const platform = item.platform.toLowerCase().trim();
            const icon = socialIcons[platform] || 'fas fa-link';

            const href = platform === 'email' &&
                         !item.url.startsWith('mailto:')
                ? 'mailto:' + item.url
                : item.url;

            const safeUrl = escapeHTML(href);

            return `
                <a href="${safeUrl}"
                   class="social-icon ${escapeHTML(platform)}"
                   target="_blank"
                   rel="noopener noreferrer"
                   title="${escapeHTML(item.platform)}"
                   aria-label="${escapeHTML(item.platform)}">
                    <i class="${icon}"></i>
                </a>
            `;
        }).join('');

    } catch (error) {
        console.error('Social Links Error:', error);

        socialContainer.innerHTML =
            '<p>Unable to load social links.</p>';
    }
});

// LOAD CONTACT INFORMATION FROM DATABASE
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('/api/profile');
        const data = await response.json();

        if (!data.success || !data.profile) return;

        const profile = data.profile;

        const contactLocation =
            document.getElementById('contactLocation');

        if (contactLocation && profile.location) {
            contactLocation.textContent = profile.location;
        }

    } catch (error) {
        console.error('Contact Information Error:', error);
    }
});


// LOAD DYNAMIC FOOTER
document.addEventListener('DOMContentLoaded', async () => {

    // Automatically update current year
    const currentYear = document.getElementById('currentYear');

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    // Load profile information
    try {
        const response = await fetch('/api/profile');
        const data = await response.json();

        if (data.success && data.profile) {
            const profile = data.profile;

            const footerName = document.getElementById('footerName');
            const footerTitle = document.getElementById('footerTitle');
            const footerCopyrightName =
                document.getElementById('footerCopyrightName');

            if (footerName && profile.full_name) {
                footerName.innerHTML =
                    escapeHTML(profile.full_name) + '<span>.</span>';
            }

            if (footerTitle && profile.title) {
                footerTitle.textContent = profile.title;
            }

            if (footerCopyrightName && profile.full_name) {
                footerCopyrightName.textContent = profile.full_name;
            }
        }

    } catch (error) {
        console.error('Footer Loading Error:', error);
    }
});
// LOAD CV FROM DATABASE
async function loadCV() {
    const container = document.getElementById('cvContainer');

    if (!container) return;

    try {
        const response = await fetch('/api/cv');
        const data = await response.json();

        container.innerHTML = '';

        if (!response.ok || !data.success || !data.cvs || data.cvs.length === 0) {
            container.innerHTML = '<p>No CV available at the moment.</p>';
            return;
        }

        // Get the latest CV
        const cv = data.cvs[0];

        const card = document.createElement('div');
        card.className = 'cv-card';

        const icon = document.createElement('i');
        icon.className = 'fas fa-file-pdf';

        const title = document.createElement('h3');
        title.textContent = cv.title;

        const description = document.createElement('p');
        description.textContent = cv.description || 'View my professional CV.';

        const buttons = document.createElement('div');
        buttons.className = 'cv-buttons';

        const viewButton = document.createElement('a');
        viewButton.href = cv.cv_file;
        viewButton.target = '_blank';
        viewButton.className = 'cv-view-btn';
        viewButton.innerHTML = '<i class="fas fa-eye"></i> View CV';

        const downloadButton = document.createElement('a');
        downloadButton.href = cv.cv_file;
        downloadButton.download = 'Dawit_Moa_CV.pdf';
        downloadButton.className = 'cv-download-btn';
        downloadButton.innerHTML = '<i class="fas fa-file-pdf"></i> Download PDF';

        buttons.appendChild(viewButton);
        buttons.appendChild(downloadButton);

        card.appendChild(icon);
        card.appendChild(title);
        card.appendChild(description);
        card.appendChild(buttons);

        container.appendChild(card);

    } catch (error) {
        console.error('Error loading CV:', error);
        container.innerHTML = '<p>Failed to load CV.</p>';
    }
}

document.addEventListener('DOMContentLoaded', loadCV);