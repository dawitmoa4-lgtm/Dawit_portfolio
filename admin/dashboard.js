
const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.content-section');

// Dashboard navigation
navItems.forEach(item => {
    item.addEventListener('click', () => {
        const sectionId = item.dataset.section;

        navItems.forEach(nav => nav.classList.remove('active'));
        sections.forEach(section => section.classList.remove('active'));

        item.classList.add('active');

        const selectedSection = document.getElementById(sectionId);

        if (selectedSection) {
            selectedSection.classList.add('active');
        }
    });
});

// Logout
const logoutButton = document.getElementById('logoutButton');

logoutButton.addEventListener('click', async () => {
    try {
        const response = await fetch('/api/admin/logout', {
            method: 'POST'
        });

        if (response.ok) {
            window.location.href = '/admin/login';
        } else {
            alert('Logout failed. Please try again.');
        }
    } catch (error) {
        alert('Unable to connect to the server.');
    }
});

// Temporary Add button notification
document.querySelectorAll('.add-button').forEach(button => {
    button.addEventListener('click', () => {
        alert('The Add form will be connected in the next step.');
    });
});

// ===============================
// SKILLS FORM MANAGEMENT
// ===============================

const addSkillButton = document.getElementById('addSkillButton');
const skillFormContainer = document.getElementById('skillFormContainer');
const skillForm = document.getElementById('skillForm');
const cancelSkillButton = document.getElementById('cancelSkillButton');
const skillStatus = document.getElementById('skillStatus');

// Open form
addSkillButton.addEventListener('click', () => {
    skillFormContainer.style.display = 'block';
});

// Close form
cancelSkillButton.addEventListener('click', () => {
    skillFormContainer.style.display = 'none';
    skillForm.reset();
    skillStatus.textContent = '';
});

// Save skill

skillForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const skill_name = document.getElementById('skillName').value.trim();
    const skill_level = document.getElementById('skillLevel').value;
    const category = document.getElementById('skillCategory').value.trim();

    const editId = skillForm.dataset.editId;

    try {
        const response = await fetch(
            editId ? `/api/skills/${editId}` : '/api/skills',
            {
                method: editId ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    skill_name,
                    skill_level,
                    category
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        skillStatus.textContent = result.message;
        skillStatus.style.color = 'green';

        skillForm.reset();
        delete skillForm.dataset.editId;

        await loadSkills();

        setTimeout(() => {
            skillFormContainer.style.display = 'none';
            skillStatus.textContent = '';
        }, 1000);

    } catch (error) {
        skillStatus.textContent = error.message;
        skillStatus.style.color = 'red';
    }
});


// ===============================
// DISPLAY SKILLS FROM DATABASE
// ===============================

async function loadSkills() {
    const skillsContent = document.getElementById('skillsContent');

    try {
        const response = await fetch('/api/skills');
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        skillsContent.innerHTML = '';

        if (result.skills.length === 0) {
            skillsContent.textContent = 'No skills added yet.';
            return;
        }

        result.skills.forEach(skill => {
            const skillCard = document.createElement('div');
            skillCard.className = 'skill-card';

            const name = document.createElement('h3');
            name.textContent = skill.skill_name;

            const level = document.createElement('p');
            level.textContent = 'Level: ' + (skill.skill_level || 'Not specified');

            const category = document.createElement('p');
            category.textContent = 'Category: ' + (skill.category || 'Not specified');

            skillCard.appendChild(name);
            skillCard.appendChild(level);
            skillCard.appendChild(category);


// Edit Button
const editButton = document.createElement('button');
editButton.textContent = 'Edit';
editButton.className = 'edit-button';

editButton.addEventListener('click', () => {
    document.getElementById('skillName').value = skill.skill_name;
    document.getElementById('skillLevel').value = skill.skill_level || '';
    document.getElementById('skillCategory').value = skill.category || '';

    skillFormContainer.style.display = 'block';

    skillForm.dataset.editId = skill.id;

    document.getElementById('skillForm').scrollIntoView({
        behavior: 'smooth'
    });
});

skillCard.appendChild(editButton);


// Delete button
const deleteButton = document.createElement('button');
deleteButton.textContent = 'Delete';
deleteButton.className = 'delete-button';

deleteButton.addEventListener('click', async () => {
    const confirmed = confirm(
        'Are you sure you want to delete this skill?'
    );

    if (!confirmed) return;

    try {
        const deleteResponse = await fetch(
            `/api/skills/${skill.id}`,
            { method: 'DELETE' }
        );

        const deleteResult = await deleteResponse.json();

        if (!deleteResponse.ok) {
            throw new Error(deleteResult.message);
        }

        alert('Skill deleted successfully!');
        await loadSkills();

    } catch (error) {
        alert(error.message);
    }
});


skillCard.appendChild(deleteButton);


            skillsContent.appendChild(skillCard);
        });

    } catch (error) {
        skillsContent.textContent = 'Error loading skills: ' + error.message;
    }
}

// Load skills when dashboard opens
loadSkills();

// =================================
// PROJECT FORM MANAGEMENT
// =================================

const addProjectButton = document.getElementById('addProjectButton');
const projectFormContainer = document.getElementById('projectFormContainer');
const projectForm = document.getElementById('projectForm');
const cancelProjectButton = document.getElementById('cancelProjectButton');
const projectStatus = document.getElementById('projectStatus');

// Open form
addProjectButton.addEventListener('click', () => {
    projectFormContainer.style.display = 'block';
});

// Cancel form
cancelProjectButton.addEventListener('click', () => {
    projectForm.reset();
    projectFormContainer.style.display = 'none';
    projectStatus.textContent = '';
});

 // Save projects
projectForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const projectData = {
        title: document.getElementById('projectTitle').value.trim(),
        description: document.getElementById('projectDescription').value.trim(),
        technologies: document.getElementById('projectTechnologies').value.trim(),
        image: document.getElementById('projectImage').value.trim(),
        github_link: document.getElementById('projectGithub').value.trim(),
        live_link: document.getElementById('projectLive').value.trim()
    };

    const editId = projectForm.dataset.editId;

    try {
        const response = await fetch(
            editId ? `/api/projects/${editId}` : '/api/projects',
            {
                method: editId ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(projectData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        projectStatus.textContent = result.message;
        projectStatus.style.color = 'green';

        projectForm.reset();
        delete projectForm.dataset.editId;

        await loadProjects();

        setTimeout(() => {
            projectFormContainer.style.display = 'none';
            projectStatus.textContent = '';
        }, 1000);

    } catch (error) {
        projectStatus.textContent = error.message;
        projectStatus.style.color = 'red';
    }
});


// =================================
// DISPLAY PROJECTS FROM DATABASE
// =================================

async function loadProjects() {
    const projectsContent = document.getElementById('projectsContent');

    try {
        const response = await fetch('/api/projects');
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        projectsContent.innerHTML = '';

        if (result.projects.length === 0) {
            projectsContent.textContent = 'No projects added yet.';
            return;
        }

        result.projects.forEach(project => {
            const card = document.createElement('div');
            card.className = 'project-card';

            // Project title
            const title = document.createElement('h3');
            title.textContent = project.title;
            card.appendChild(title);

            // Description
            const description = document.createElement('p');
            description.textContent = project.description || 'No description available.';
            card.appendChild(description);

            // Technologies
            const technologies = document.createElement('p');
            technologies.textContent = 'Technologies: ' +
                (project.technologies || 'Not specified');
            card.appendChild(technologies);

            // GitHub link
            if (project.github_link) {
                const github = document.createElement('a');
                github.textContent = 'GitHub';
                github.href = project.github_link;
                github.target = '_blank';
                github.rel = 'noopener noreferrer';
                card.appendChild(github);
            }

            // Live Demo link
            if (project.live_link) {
                const live = document.createElement('a');
                live.textContent = 'Live Demo';
                live.href = project.live_link;
                live.target = '_blank';
                live.rel = 'noopener noreferrer';
                card.appendChild(live);
            }


// Edit Project Button
const editButton = document.createElement('button');

editButton.textContent = 'Edit';
editButton.className = 'project-edit-button';

editButton.addEventListener('click', () => {
    document.getElementById('projectTitle').value = project.title;
    document.getElementById('projectDescription').value =
        project.description || '';

    document.getElementById('projectTechnologies').value =
        project.technologies || '';

    document.getElementById('projectImage').value =
        project.image || '';

    document.getElementById('projectGithub').value =
        project.github_link || '';

    document.getElementById('projectLive').value =
        project.live_link || '';

    projectForm.dataset.editId = project.id;

    projectFormContainer.style.display = 'block';

    projectForm.scrollIntoView({
        behavior: 'smooth'
    });
});

card.appendChild(editButton);


// Delete Project Button
const deleteButton = document.createElement('button');

deleteButton.textContent = 'Delete';
deleteButton.className = 'project-delete-button';

deleteButton.addEventListener('click', async () => {
    const confirmed = confirm(
        'Are you sure you want to delete this project?'
    );

    if (!confirmed) return;

    try {
        const deleteResponse = await fetch(
            `/api/projects/${project.id}`,
            { method: 'DELETE' }
        );

        const deleteResult = await deleteResponse.json();

        if (!deleteResponse.ok) {
            throw new Error(deleteResult.message);
        }

        alert('Project deleted successfully!');

        await loadProjects();

    } catch (error) {
        alert(error.message);
    }
});

card.appendChild(deleteButton);


            projectsContent.appendChild(card);
        });

    } catch (error) {
        projectsContent.textContent =
            'Error loading projects: ' + error.message;
    }
}

// Load projects when dashboard opens
loadProjects();


// =====================================
// EDUCATION MANAGEMENT
// =====================================

const educationFormContainer = document.getElementById('educationFormContainer');
const educationForm = document.getElementById('educationForm');
const addEducationBtn = document.getElementById('addEducationBtn');
const cancelEducationBtn = document.getElementById('cancelEducationBtn');
const educationContent = document.getElementById('educationContent');
const educationStatus = document.getElementById('educationStatus');

// Open Education Form
addEducationBtn.addEventListener('click', () => {
    educationForm.reset();
    educationForm.dataset.editId = '';
    document.getElementById('educationFormTitle').textContent = 'Add New Education';
    educationFormContainer.style.display = 'block';
});

// Cancel Education Form
cancelEducationBtn.addEventListener('click', () => {
    educationFormContainer.style.display = 'none';
    educationForm.reset();
});

// Add Education

// Add or Update Education
educationForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const educationData = {
        institution: document.getElementById('institution').value.trim(),
        department: document.getElementById('department').value.trim(),
        qualification: document.getElementById('qualification').value.trim(),
        start_year: document.getElementById('start_year').value.trim(),
        end_year: document.getElementById('end_year').value.trim()
    };

    const editId = educationForm.dataset.editId;

    const url = editId
        ? `/api/education/${editId}`
        : '/api/education';

    const method = editId ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(educationData)
        });

        const result = await response.json();

        if (result.success) {
            alert(editId
                ? 'Education updated successfully!'
                : 'Education added successfully!');

            educationForm.reset();
            educationForm.dataset.editId = '';
            educationFormContainer.style.display = 'none';

            await loadEducation();

        } else {
            alert(result.message || 'Operation failed!');
        }

    } catch (error) {
        console.error('Education Error:', error);
        alert('Server connection failed!');
    }
});


// Load and Display Education
async function loadEducation() {
    try {
        const response = await fetch('/api/education');
        const result = await response.json();

        if (!result.success) {
            educationContent.textContent = 'Failed to load education records.';
            return;
        }

        if (result.education.length === 0) {
            educationContent.innerHTML = '<p>No education records found.</p>';
            return;
        }

        educationContent.innerHTML = result.education.map(item => `
            <div class="education-card">

                <h3>${item.institution}</h3>

                <p><strong>Department:</strong> ${item.department || '-'}</p>

                <p><strong>Qualification:</strong> ${item.qualification}</p>

                <p><strong>Duration:</strong>
                    ${item.start_year || '-'} - ${item.end_year || '-'}
                </p>

                <button class="edit-button"
                    data-action="edit"
                    data-id="${item.id}">
                    Edit
                </button>

                <button class="delete-button"
                    data-action="delete"
                    data-id="${item.id}">
                    Delete
                </button>

            </div>
        `).join('');

    } catch (error) {
        console.error('Load Education Error:', error);
        educationContent.textContent = 'Unable to load education records.';
    }
}

// Education Edit and Delete Events
educationContent.addEventListener('click', async (e) => {

    const button = e.target.closest('button[data-action]');

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === 'edit') {

        const response = await fetch('/api/education');
        const result = await response.json();

        if (!result.success) return;

        const item = result.education.find(
            education => String(education.id) === String(id)
        );

        if (!item) return;

        document.getElementById('institution').value = item.institution || '';
        document.getElementById('department').value = item.department || '';
        document.getElementById('qualification').value = item.qualification || '';
        document.getElementById('start_year').value = item.start_year || '';
        document.getElementById('end_year').value = item.end_year || '';

        educationForm.dataset.editId = id;

        document.getElementById('educationFormTitle').textContent =
            'Edit Education';

        educationFormContainer.style.display = 'block';

        educationFormContainer.scrollIntoView({
            behavior: 'smooth'
        });
    }

    if (action === 'delete') {

        const confirmDelete = confirm(
            'Are you sure you want to delete this education record?'
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(`/api/education/${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (result.success) {
                alert('Education deleted successfully!');
                await loadEducation();
            } else {
                alert(result.message || 'Delete failed!');
            }

        } catch (error) {
            console.error('Delete Education Error:', error);
            alert('Server connection failed!');
        }
    }
});



// Load Education when Dashboard opens
loadEducation();


// =====================================
// EXPERIENCE MANAGEMENT
// =====================================

const experienceFormContainer = document.getElementById('experienceFormContainer');
const experienceForm = document.getElementById('experienceForm');
const addExperienceBtn = document.getElementById('addExperienceBtn');
const cancelExperienceBtn = document.getElementById('cancelExperienceBtn');
const experienceContent = document.getElementById('experienceContent');
const experienceStatus = document.getElementById('experienceStatus');

// Open Experience Form
addExperienceBtn.addEventListener('click', () => {
    experienceForm.reset();
    experienceForm.dataset.editId = '';

    document.getElementById('experienceFormTitle').textContent =
        'Add New Experience';

    experienceFormContainer.style.display = 'block';
});

// Cancel Experience Form
cancelExperienceBtn.addEventListener('click', () => {
    experienceFormContainer.style.display = 'none';
    experienceForm.reset();
    experienceForm.dataset.editId = '';
});


// Add or Update Experience
experienceForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const experienceData = {
        company: document.getElementById('company').value.trim(),
        position: document.getElementById('position').value.trim(),
        description: document.getElementById('description').value.trim(),
        start_date: document.getElementById('start_date').value || null,
        end_date: document.getElementById('end_date').value || null
    };

    const editId = experienceForm.dataset.editId;

    const url = editId
        ? `/api/experience/${editId}`
        : '/api/experience';

    const method = editId ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(experienceData)
        });

        const result = await response.json();

        if (result.success) {
            alert(editId
                ? 'Experience updated successfully!'
                : 'Experience added successfully!');

            experienceForm.reset();
            experienceForm.dataset.editId = '';
            experienceFormContainer.style.display = 'none';

            await loadExperience();

        } else {
            alert(result.message || 'Operation failed!');
        }

    } catch (error) {
        console.error('Experience Error:', error);
        alert('Server connection failed!');
    }
});



// Load and Display Experience
async function loadExperience() {
    try {
        const response = await fetch('/api/experience');
        const result = await response.json();

        if (!result.success) {
            experienceContent.textContent =
                'Failed to load experience records.';
            return;
        }

        if (result.experience.length === 0) {
            experienceContent.innerHTML =
                '<p>No experience records found.</p>';
            return;
        }

        experienceContent.innerHTML = result.experience.map(item => `
            <div class="experience-card">

                <h3>${item.position}</h3>
                <h4>${item.company}</h4>

                <p>${item.description || '-'}</p>

                <p>
                    <strong>Duration:</strong>
                    ${item.start_date ? item.start_date.substring(0, 10) : '-'}
                    -
                    ${item.end_date ? item.end_date.substring(0, 10) : 'Present'}
                </p>

                <button class="edit-button"
                    data-action="edit"
                    data-id="${item.id}">
                    Edit
                </button>

                <button class="delete-button"
                    data-action="delete"
                    data-id="${item.id}">
                    Delete
                </button>

            </div>
        `).join('');

    } catch (error) {
        console.error('Load Experience Error:', error);
        experienceContent.textContent =
            'Unable to load experience records.';
    }
}


// Experience Edit and Delete Events
experienceContent.addEventListener('click', async (e) => {

    const button = e.target.closest('button[data-action]');

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    // EDIT EXPERIENCE
    if (action === 'edit') {

        const response = await fetch('/api/experience');
        const result = await response.json();

        if (!result.success) return;

        const item = result.experience.find(
            experience => String(experience.id) === String(id)
        );

        if (!item) return;

        document.getElementById('company').value = item.company || '';
        document.getElementById('position').value = item.position || '';
        document.getElementById('description').value = item.description || '';

        document.getElementById('start_date').value =
            item.start_date ? String(item.start_date).substring(0, 10) : '';

        document.getElementById('end_date').value =
            item.end_date ? String(item.end_date).substring(0, 10) : '';

        experienceForm.dataset.editId = id;

        document.getElementById('experienceFormTitle').textContent =
            'Edit Experience';

        experienceFormContainer.style.display = 'block';

        experienceFormContainer.scrollIntoView({
            behavior: 'smooth'
        });
    }

    // DELETE EXPERIENCE
    if (action === 'delete') {

        const confirmDelete = confirm(
            'Are you sure you want to delete this experience?'
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(`/api/experience/${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (result.success) {
                alert('Experience deleted successfully!');
                await loadExperience();
            } else {
                alert(result.message || 'Delete failed!');
            }

        } catch (error) {
            console.error('Delete Experience Error:', error);
            alert('Server connection failed!');
        }
    }
});


// Load Experience when Dashboard opens
loadExperience();

// ===============================
// CERTIFICATES MANAGEMENT
// ===============================

const addCertificateBtn = document.getElementById('addCertificateBtn');
const certificateFormContainer = document.getElementById('certificateFormContainer');
const certificateForm = document.getElementById('certificateForm');
const cancelCertificateBtn = document.getElementById('cancelCertificateBtn');
const certificateStatus = document.getElementById('certificateStatus');
const certificatesContent = document.getElementById('certificatesContent');
const certificateFileInput = document.getElementById('certificateFile');
const certificateImagePreview = document.getElementById('certificateImagePreview');
// Open Certificate Form
addCertificateBtn.addEventListener('click', () => {
    certificateForm.reset();
    certificateForm.dataset.editId = '';
    certificateImagePreview.innerHTML = '';
    document.getElementById('certificateFormTitle').textContent = 'Add New Certificate';
    certificateStatus.textContent = '';
    certificateFormContainer.style.display = 'block';
});

// Cancel Certificate Form
cancelCertificateBtn.addEventListener('click', () => {
    certificateFormContainer.style.display = 'none';
    certificateForm.reset();
});


// ADD AND UPDATE CERTIFICATE

certificateForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const editId = certificateForm.dataset.editId;

    const formData = new FormData();

    formData.append(
        'title',
        document.getElementById('certificateTitle').value
    );

    formData.append(
        'issuer',
        document.getElementById('certificateIssuer').value
    );

    formData.append(
        'issue_date',
        document.getElementById('certificateIssueDate').value
    );

    const imageFile = certificateFileInput.files[0];

    if (imageFile) {
        formData.append('certificateFile', imageFile);
    }

    try {
        const response = await fetch(
            editId
                ? `/api/certificates/${editId}`
                : '/api/certificates',
            {
                method: editId ? 'PUT' : 'POST',
                body: formData
            }
        );

        const result = await response.json();

        if (result.success) {
            alert(editId
                ? 'Certificate updated successfully!'
                : 'Certificate added successfully!'
            );

            certificateForm.reset();
            certificateForm.dataset.editId = '';
            certificateFormContainer.style.display = 'none';
            certificateImagePreview.innerHTML = '';

            loadCertificates();

        } else {
            alert(result.message || 'Operation failed!');
        }

    } catch (error) {
        console.error('Certificate Upload Error:', error);
        alert('Failed to upload certificate!');
    }
});


// CERTIFICATE IMAGE PREVIEW
certificateFileInput.addEventListener('change', function () {
    const file = this.files[0];

    certificateImagePreview.innerHTML = '';

    if (!file) return;

    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
        alert('Only JPG, PNG and WEBP images are allowed!');
        this.value = '';
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert('Image must not exceed 5MB!');
        this.value = '';
        return;
    }

    const image = document.createElement('img');

    image.src = URL.createObjectURL(file);
    image.alt = 'Certificate Preview';
    image.style.maxWidth = '250px';
    image.style.maxHeight = '180px';
    image.style.objectFit = 'contain';

    certificateImagePreview.appendChild(image);
});


// ===============================
// LOAD CERTIFICATES
// ===============================

async function loadCertificates() {
    try {
        const response = await fetch('/api/certificates');
        const result = await response.json();

        if (result.success) {

            if (result.certificates.length === 0) {
                certificatesContent.innerHTML = '<p>No certificates found.</p>';
                return;
            }

            certificatesContent.innerHTML = result.certificates.map(certificate => `
                <div class="certificate-card">

                    <h3>${certificate.title}</h3>
    ${certificate.certificate_file ? `
    <img
        src="${certificate.certificate_file}"
        alt="Certificate Image"
        class="certificate-image"
    >
` : '<p>No certificate image uploaded.</p>'}


                    <p><strong>Issuer:</strong> ${certificate.issuer}</p>

                    <p><strong>Issue Date:</strong> ${certificate.issue_date
                        ? String(certificate.issue_date).substring(0, 10)
                        : 'Not specified'}</p>

                    <p><strong>Certificate File:</strong>
                        ${certificate.certificate_file || 'Not available'}
                    </p>

                    <div class="certificate-actions">

                        <button
                            class="edit-certificate-btn"
                            data-id="${certificate.id}">
                            Edit
                        </button>

                        <button
                            class="delete-certificate-btn"
                            data-id="${certificate.id}">
                            Delete
                        </button>

                    </div>

                </div>
            `).join('');
        }

    } catch (error) {
        console.error('Load Certificates Error:', error);
        certificatesContent.innerHTML = '<p>Failed to load certificates.</p>';
    }
}


// ===============================
// EDIT AND DELETE CERTIFICATES
// ===============================

certificatesContent.addEventListener('click', async (e) => {

    // EDIT CERTIFICATE
    const editButton = e.target.closest('.edit-certificate-btn');

    if (editButton) {

        const id = editButton.dataset.id;

        try {
            const response = await fetch('/api/certificates');
            const result = await response.json();

            const certificate = result.certificates.find(
                item => String(item.id) === String(id)
            );

            if (!certificate) {
                alert('Certificate not found!');
                return;
            }

            document.getElementById('certificateTitle').value =
                certificate.title || '';

            document.getElementById('certificateIssuer').value =
                certificate.issuer || '';

    certificateFileInput.value = '';

certificateImagePreview.innerHTML = '';

if (certificate.certificate_file) {
    const oldImage = document.createElement('img');

    oldImage.src = certificate.certificate_file;
    oldImage.alt = 'Existing Certificate';

    oldImage.style.maxWidth = '250px';
    oldImage.style.maxHeight = '180px';
    oldImage.style.objectFit = 'contain';
    oldImage.style.borderRadius = '8px';
    oldImage.style.border = '1px solid #ddd';

    certificateImagePreview.appendChild(oldImage);
}

            document.getElementById('certificateIssueDate').value =
                certificate.issue_date
                    ? String(certificate.issue_date).substring(0, 10)
                    : '';

            certificateForm.dataset.editId = id;

            document.getElementById('certificateFormTitle').textContent =
                'Edit Certificate';

            certificateFormContainer.style.display = 'block';

            certificateFormContainer.scrollIntoView({
                behavior: 'smooth'
            });

        } catch (error) {
            console.error(error);
            alert('Failed to load certificate!');
        }
    }


    // DELETE CERTIFICATE
    const deleteButton = e.target.closest('.delete-certificate-btn');

    if (deleteButton) {

        const id = deleteButton.dataset.id;

        const confirmDelete = confirm(
            'Are you sure you want to delete this certificate?'
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(`/api/certificates/${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (result.success) {
                alert('Certificate deleted successfully!');
                loadCertificates();
            } else {
                alert(result.message);
            }

        } catch (error) {
            console.error(error);
            alert('Failed to delete certificate!');
        }
    }

});
// Load certificates when dashboard opens
loadCertificates();


// =====================================
// SERVICES MANAGEMENT
// =====================================

const addServiceBtn = document.getElementById('addServiceBtn');
const serviceFormContainer = document.getElementById('serviceFormContainer');
const serviceForm = document.getElementById('serviceForm');
const cancelServiceBtn = document.getElementById('cancelServiceBtn');
const serviceFormTitle = document.getElementById('serviceFormTitle');
const serviceStatus = document.getElementById('serviceStatus');
const servicesContent = document.getElementById('servicesContent');


// OPEN SERVICE FORM
addServiceBtn.addEventListener('click', () => {
    serviceForm.reset();
    serviceForm.dataset.editId = '';

    serviceFormTitle.textContent = 'Add New Service';
    serviceStatus.textContent = '';

    serviceFormContainer.style.display = 'block';
});


// CANCEL SERVICE FORM
cancelServiceBtn.addEventListener('click', () => {
    serviceFormContainer.style.display = 'none';
    serviceForm.reset();
    serviceForm.dataset.editId = '';
});


// ADD AND UPDATE SERVICE
serviceForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const editId = serviceForm.dataset.editId;

    const serviceData = {
        title: document.getElementById('serviceTitle').value.trim(),
        description: document.getElementById('serviceDescription').value.trim()
    };

    try {
        const response = await fetch(
            editId ? `/api/services/${editId}` : '/api/services',
            {
                method: editId ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(serviceData)
            }
        );

        const result = await response.json();

        if (result.success) {
            alert(editId
                ? 'Service updated successfully!'
                : 'Service added successfully!'
            );

            serviceForm.reset();
            serviceForm.dataset.editId = '';
            serviceFormContainer.style.display = 'none';

            loadServices();

        } else {
            alert(result.message || 'Operation failed!');
        }

    } catch (error) {
        console.error('Service Error:', error);
        alert('Something went wrong!');
    }
});


// LOAD AND DISPLAY SERVICES
async function loadServices() {
    try {
        const response = await fetch('/api/services');
        const result = await response.json();

        if (!result.success) {
            servicesContent.textContent = 'Failed to load services.';
            return;
        }

        if (result.services.length === 0) {
            servicesContent.innerHTML = '<p>No services found.</p>';
            return;
        }

        servicesContent.innerHTML = result.services.map(service => `
            <div class="service-card">

                <h3>${escapeServiceHTML(service.title)}</h3>

                <p>${escapeServiceHTML(service.description)}</p>

                <div class="service-actions">

                    <button
                        class="edit-service-btn"
                        data-id="${service.id}">
                        Edit
                    </button>

                    <button
                        class="delete-service-btn"
                        data-id="${service.id}">
                        Delete
                    </button>

                </div>

            </div>
        `).join('');

    } catch (error) {
        console.error('Load Services Error:', error);
        servicesContent.textContent = 'Failed to load services.';
    }
}


// PROTECT HTML OUTPUT
function escapeServiceHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}


// EDIT AND DELETE SERVICES
servicesContent.addEventListener('click', async (e) => {

    // EDIT SERVICE
    const editButton = e.target.closest('.edit-service-btn');

    if (editButton) {
        const id = editButton.dataset.id;

        try {
            const response = await fetch('/api/services');
            const result = await response.json();

            const service = result.services.find(
                item => String(item.id) === String(id)
            );

            if (!service) {
                alert('Service not found!');
                return;
            }

            document.getElementById('serviceTitle').value =
                service.title || '';

            document.getElementById('serviceDescription').value =
                service.description || '';

            serviceForm.dataset.editId = id;

            serviceFormTitle.textContent = 'Edit Service';
            serviceFormContainer.style.display = 'block';

            serviceFormContainer.scrollIntoView({
                behavior: 'smooth'
            });

        } catch (error) {
            console.error(error);
            alert('Failed to load service!');
        }
    }


    // DELETE SERVICE
    const deleteButton = e.target.closest('.delete-service-btn');

    if (deleteButton) {
        const id = deleteButton.dataset.id;

        const confirmDelete = confirm(
            'Are you sure you want to delete this service?'
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(`/api/services/${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (result.success) {
                alert('Service deleted successfully!');
                loadServices();
            } else {
                alert(result.message);
            }

        } catch (error) {
            console.error(error);
            alert('Failed to delete service!');
        }
    }

});


// LOAD SERVICES WHEN DASHBOARD OPENS
loadServices();

// ===============================
// SOCIAL LINKS MANAGEMENT
// ===============================

const socialLinkFormContainer = document.getElementById('socialLinkFormContainer');
const socialLinkForm = document.getElementById('socialLinkForm');
const addSocialLinkBtn = document.getElementById('addSocialLinkBtn');
const cancelSocialLinkBtn = document.getElementById('cancelSocialLinkBtn');
const socialLinkFormTitle = document.getElementById('socialLinkFormTitle');
const socialPlatform = document.getElementById('socialPlatform');
const socialUrl = document.getElementById('socialUrl');
const socialLinkStatus = document.getElementById('socialLinkStatus');
const socialLinksContent = document.getElementById('socialLinksContent');


// OPEN FORM
addSocialLinkBtn.addEventListener('click', () => {
    socialLinkForm.reset();
    delete socialLinkForm.dataset.editId;

    socialLinkFormTitle.textContent = 'Add Social Link';
    socialLinkStatus.textContent = '';
    socialLinkFormContainer.style.display = 'block';
});


// CANCEL FORM
cancelSocialLinkBtn.addEventListener('click', () => {
    socialLinkForm.reset();
    delete socialLinkForm.dataset.editId;

    socialLinkFormContainer.style.display = 'none';
    socialLinkStatus.textContent = '';
});


// ADD / UPDATE SOCIAL LINK
socialLinkForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const platform = socialPlatform.value;
    const url = socialUrl.value.trim();

    try {
        new URL(url);
        if (!['http:', 'https:'].includes(new URL(url).protocol)) {
            throw new Error('Invalid URL');
        }
    } catch {
        socialLinkStatus.textContent = 'Please enter a valid HTTP or HTTPS URL.';
        socialLinkStatus.style.color = 'red';
        return;
    }

    const editId = socialLinkForm.dataset.editId;

    const endpoint = editId
        ? `/api/social-links/${editId}`
        : '/api/social-links';

    const method = editId ? 'PUT' : 'POST';

    try {
        const response = await fetch(endpoint, {
            method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ platform, url })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Operation failed');
        }

        socialLinkStatus.textContent = data.message;
        socialLinkStatus.style.color = 'green';

        socialLinkForm.reset();
        delete socialLinkForm.dataset.editId;
        socialLinkFormContainer.style.display = 'none';

        loadSocialLinks();

    } catch (error) {
        socialLinkStatus.textContent = error.message;
        socialLinkStatus.style.color = 'red';
    }
});


// LOAD SOCIAL LINKS
async function loadSocialLinks() {
    try {
        const response = await fetch('/api/social-links');
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Failed to load social links');
        }

        if (data.socialLinks.length === 0) {
            socialLinksContent.innerHTML =
                '<p>No social links added yet.</p>';
            return;
        }

        socialLinksContent.innerHTML = data.socialLinks.map(link => `
            <div class="social-link-card">
                <h3>${escapeSocialHTML(link.platform)}</h3>

                <p>
                    <a href="${escapeSocialHTML(link.url)}"
                       target="_blank"
                       rel="noopener noreferrer">
                        ${escapeSocialHTML(link.url)}
                    </a>
                </p>

                <button type="button"
                        data-action="edit"
                        data-id="${link.id}">
                    Edit
                </button>

                <button type="button"
                        data-action="delete"
                        data-id="${link.id}">
                    Delete
                </button>
            </div>
        `).join('');

    } catch (error) {
        socialLinksContent.innerHTML =
            '<p>Failed to load social links.</p>';
        console.error('Social Links Error:', error);
    }
}


// ESCAPE HTML
function escapeSocialHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}


// EDIT / DELETE EVENTS
socialLinksContent.addEventListener('click', async (e) => {
    const button = e.target.closest('button[data-action]');

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === 'edit') {
        try {
            const response = await fetch('/api/social-links');
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error('Could not load social links');
            }

            const link = data.socialLinks.find(item => item.id == id);

            if (!link) return;

            socialLinkForm.dataset.editId = id;
            socialPlatform.value = link.platform;
            socialUrl.value = link.url;

            socialLinkFormTitle.textContent = 'Edit Social Link';
            socialLinkStatus.textContent = '';
            socialLinkFormContainer.style.display = 'block';

        } catch (error) {
            alert(error.message);
        }
    }

    if (action === 'delete') {
        if (!confirm('Are you sure you want to delete this social link?')) {
            return;
        }

        try {
            const response = await fetch(`/api/social-links/${id}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Delete failed');
            }

            alert(data.message);
            loadSocialLinks();

        } catch (error) {
            alert(error.message);
        }
    }
});

// INITIAL LOAD
loadSocialLinks();

// ===================================
// MESSAGES MANAGEMENT
// ===================================

const messagesContent = document.getElementById('messagesContent');
const messagesStatus = document.getElementById('messagesStatus');
const refreshMessagesBtn = document.getElementById('refreshMessagesBtn');


// LOAD MESSAGES
async function loadMessages() {
    try {
        messagesContent.innerHTML = '<p>Loading messages...</p>';

        const response = await fetch('/api/messages');
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Failed to load messages');
        }

        if (!data.messages || data.messages.length === 0) {
            messagesContent.innerHTML =
                '<p class="no-messages">No messages received yet.</p>';
            return;
        }

        messagesContent.innerHTML = data.messages.map(message => `
            <div class="message-card">

                <div class="message-header">
                    <h3>${escapeMessageHTML(message.name)}</h3>

                    <span class="message-date">
                        ${message.created_at
                            ? new Date(message.created_at).toLocaleString()
                            : ''}
                    </span>
                </div>

     
<p>
    <strong>Email:</strong>
    ${escapeMessageHTML(message.email)}
</p>

<!-- REPLY SECTION -->
<button type="button"
    class="reply-message-btn"
    data-id="${message.id}">
    <i class="fas fa-reply"></i> Reply
</button>

<div class="reply-box" id="reply-box-${message.id}" hidden>
    <textarea
        class="reply-text"
        id="reply-text-${message.id}"
        placeholder="Write your reply here..."
        rows="5"></textarea>

    <button type="button"
        class="send-reply-btn"
        data-id="${message.id}">
        <i class="fas fa-paper-plane"></i> Send Reply
    </button>

    <p class="reply-status" id="reply-status-${message.id}"></p>
</div>

<p>
    <strong>Subject:</strong>
    ${escapeMessageHTML(message.subject || 'No subject')}
</p>


                <div class="message-body">
                    ${escapeMessageHTML(message.message)}
                </div>

                <button
                    type="button"
                    class="delete-message-btn"
                    data-id="${message.id}">
                    <i class="fas fa-trash"></i> Delete
                </button>

            </div>
        `).join('');

    } catch (error) {
        messagesContent.innerHTML =
            '<p>Failed to load messages.</p>';

        messagesStatus.textContent = error.message;
        messagesStatus.style.color = 'red';

        console.error('Messages Error:', error);
    }
}


// ESCAPE HTML
function escapeMessageHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}


// REFRESH MESSAGES
refreshMessagesBtn.addEventListener('click', () => {
    messagesStatus.textContent = '';
    loadMessages();
});

// OPEN REPLY BOX
messagesContent.addEventListener('click', (e) => {
    const button = e.target.closest('.reply-message-btn');

    if (!button) return;

    const id = button.dataset.id;
    const box = document.getElementById(`reply-box-${id}`);

    box.hidden = !box.hidden;

    if (!box.hidden) {
        document.getElementById(`reply-text-${id}`).focus();
    }
});


// SEND EMAIL REPLY
messagesContent.addEventListener('click', async (e) => {
    const button = e.target.closest('.send-reply-btn');

    if (!button) return;

    const id = button.dataset.id;
    const textarea = document.getElementById(`reply-text-${id}`);
    const status = document.getElementById(`reply-status-${id}`);
    const reply = textarea.value.trim();

    if (!reply) {
        status.textContent = 'Please write your reply first.';
        status.style.color = 'red';
        return;
    }

    button.disabled = true;
    button.textContent = 'Sending...';

    try {
        const response = await fetch(`/api/messages/${id}/reply`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ reply })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Failed to send reply.');
        }

        status.textContent = 'Reply sent successfully!';
        status.style.color = 'green';
        textarea.value = '';

    } catch (error) {
        status.textContent = error.message;
        status.style.color = 'red';

    } finally {
        button.disabled = false;
        button.innerHTML = '<i class="fas fa-paper-plane"></i> Send Reply';
    }
});

// DELETE MESSAGE
messagesContent.addEventListener('click', async (e) => {
    const button = e.target.closest('.delete-message-btn');

    if (!button) return;

    const id = button.dataset.id;

    if (!confirm('Are you sure you want to delete this message?')) {
        return;
    }

    try {
        const response = await fetch(`/api/messages/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Failed to delete message');
        }

        messagesStatus.textContent = data.message;
        messagesStatus.style.color = 'green';

        loadMessages();

    } catch (error) {
        messagesStatus.textContent = error.message;
        messagesStatus.style.color = 'red';
    }
});


// INITIAL LOAD
loadMessages();


// ===================================
// DASHBOARD STATISTICS
// ===================================

async function loadDashboardStats() {
    try {
        const response = await fetch('/api/dashboard-stats');

        const data = await response.json();

        if (!data.success) {
            console.error('Failed to load dashboard statistics');
            return;
        }

        document.getElementById('totalProjects').textContent =
            data.stats.projects;

        document.getElementById('totalSkills').textContent =
            data.stats.skills;

        document.getElementById('totalMessages').textContent =
            data.stats.messages;

        document.getElementById('totalCertificates').textContent =
            data.stats.certificates;

        document.getElementById('totalExperience').textContent =
            data.stats.experience;

        document.getElementById('totalEducation').textContent =
            data.stats.education;

    } catch (error) {
        console.error('Dashboard Statistics Error:', error);
    }
}

// Load statistics when dashboard opens
loadDashboardStats();


// ======================================
// PROFILE IMAGE MANAGEMENT
// ======================================

document.addEventListener('DOMContentLoaded', () => {

    const profileImage = document.getElementById('adminProfileImage');
    const profileInput = document.getElementById('profileImageInput');
    const profileName = document.getElementById('profileName');
    const profileStatus = document.getElementById('profileImageStatus');

    if (!profileImage || !profileInput) return;

    // LOAD PROFILE
    async function loadProfile() {
        try {
            const response = await fetch('/api/profile');
            const data = await response.json();

            if (data.success && data.profile) {

                if (data.profile.profile_image) {
                    profileImage.src = data.profile.profile_image;
                }

                if (data.profile.full_name) {
                    profileName.textContent = data.profile.full_name;
                }
            }

        } catch (error) {
            console.error('Profile loading error:', error);
        }
    }

    // SELECT AND UPLOAD IMAGE
    profileInput.addEventListener('change', async () => {

        const file = profileInput.files[0];

        if (!file) return;

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!allowedTypes.includes(file.type)) {
            profileStatus.textContent =
                'Please select JPG, PNG or WEBP image.';
            profileInput.value = '';
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            profileStatus.textContent =
                'Image size must be less than 5MB.';
            profileInput.value = '';
            return;
        }

        // PREVIEW
        const previewURL = URL.createObjectURL(file);
        profileImage.src = previewURL;

        profileStatus.textContent = 'Uploading image...';

        const formData = new FormData();
        formData.append('profile_image', file);

        try {

            const response = await fetch('/api/profile/image', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Upload failed');
            }

            profileImage.src = data.image + '?t=' + Date.now();

            profileStatus.textContent =
                'Profile image updated successfully!';

        } catch (error) {

            console.error(error);

            profileStatus.textContent =
                error.message || 'Image upload failed.';

            loadProfile();

        } finally {
            URL.revokeObjectURL(previewURL);
            profileInput.value = '';
        }

    });

    loadProfile();

});

// ======================================
// PROFILE INFORMATION MANAGEMENT
// ======================================

document.addEventListener('DOMContentLoaded', () => {

    const profileForm = document.getElementById('profileForm');

    if (!profileForm) return;

    const fullNameInput = document.getElementById('profileFullName');
    const titleInput = document.getElementById('profileTitle');
    const homeIntroInput = document.getElementById('profileHomeIntro');
    const biographyInput = document.getElementById('profileBiography');
    const emailInput = document.getElementById('profileEmail');
    const phoneInput = document.getElementById('profilePhone');
    const locationInput = document.getElementById('profileLocation');
    const status = document.getElementById('profileFormStatus');

    // LOAD PROFILE INFORMATION
    async function loadProfileInformation() {

        try {
            const response = await fetch('/api/profile');
            const data = await response.json();

            if (!data.success || !data.profile) return;

            const profile = data.profile;

            fullNameInput.value = profile.full_name || '';
            titleInput.value = profile.title || '';
            homeIntroInput.value = profile.home_intro || '';
            biographyInput.value = profile.biography || '';
            emailInput.value = profile.email || '';
            phoneInput.value = profile.phone || '';
            locationInput.value = profile.location || '';

        } catch (error) {
            console.error('Profile loading error:', error);
            status.textContent = 'Failed to load profile information.';
        }
    }

    // SAVE PROFILE INFORMATION
    profileForm.addEventListener('submit', async (event) => {

        event.preventDefault();

        status.textContent = 'Saving profile...';

        const profileData = {
            full_name: fullNameInput.value.trim(),
            title: titleInput.value.trim(),
            home_intro: homeIntroInput.value.trim(),
            biography: biographyInput.value.trim(),
            email: emailInput.value.trim(),
            phone: phoneInput.value.trim(),
            location: locationInput.value.trim()
        };

        try {

            const response = await fetch('/api/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(profileData)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Profile update failed.');
            }

            status.textContent = 'Profile updated successfully!';

        } catch (error) {

            console.error('Profile save error:', error);
            status.textContent = error.message;

        }

    });

    // LOAD PROFILE WHEN DASHBOARD OPENS
    loadProfileInformation();

});

// =====================================
// CV MANAGEMENT
// =====================================

const addCVBtn = document.getElementById('addCVBtn');
const cvFormContainer = document.getElementById('cvFormContainer');
const cvForm = document.getElementById('cvForm');
const cancelCVBtn = document.getElementById('cancelCVBtn');
const cvFormTitle = document.getElementById('cvFormTitle');
const cvStatus = document.getElementById('cvStatus');
const cvContent = document.getElementById('cvContent');


// OPEN CV FORM
addCVBtn.addEventListener('click', () => {
    cvForm.reset();
    cvForm.dataset.editId = '';

    document.getElementById('cvFile').required = true;
    cvFormTitle.textContent = 'Upload New CV';
    cvStatus.textContent = '';

    cvFormContainer.style.display = 'block';
    cvFormContainer.scrollIntoView({ behavior: 'smooth' });
});


// CANCEL CV FORM
cancelCVBtn.addEventListener('click', () => {
    cvFormContainer.style.display = 'none';
    cvForm.reset();
    cvForm.dataset.editId = '';
});


// ADD AND UPDATE CV
cvForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const editId = cvForm.dataset.editId;
    const file = document.getElementById('cvFile').files[0];

    const formData = new FormData();

    formData.append(
        'title',
        document.getElementById('cvTitle').value.trim()
    );

    formData.append(
        'description',
        document.getElementById('cvDescription').value.trim()
    );

    if (file) {
        if (file.type !== 'application/pdf') {
            alert('Please select a PDF file only!');
            return;
        }

        formData.append('cvFile', file);
    }

    try {
        const response = await fetch(
            editId ? `/api/cv/${editId}` : '/api/cv',
            {
                method: editId ? 'PUT' : 'POST',
                body: formData
            }
        );

        const result = await response.json();

        if (result.success) {
            alert(editId
                ? 'CV updated successfully!'
                : 'CV uploaded successfully!'
            );

            cvForm.reset();
            cvForm.dataset.editId = '';
            cvFormContainer.style.display = 'none';

            loadCVs();

        } else {
            alert(result.message || 'CV operation failed!');
        }

    } catch (error) {
        console.error('CV Error:', error);
        alert('Something went wrong!');
    }
});


// LOAD AND DISPLAY CVS
async function loadCVs() {
    try {
        const response = await fetch('/api/cv');
        const result = await response.json();

        if (!result.success) {
            cvContent.textContent = 'Failed to load CVs.';
            return;
        }

        if (!result.cvs || result.cvs.length === 0) {
            cvContent.innerHTML = '<p>No CV uploaded yet.</p>';
            return;
        }

        cvContent.innerHTML = result.cvs.map(cv => {
            const fileUrl = cv.cv_file.startsWith('/')
                ? cv.cv_file
                : `/uploads/${cv.cv_file}`;

            return `
                <div class="service-card cv-admin-card">
                    <h3>${escapeServiceHTML(cv.title)}</h3>

                    <p>${escapeServiceHTML(cv.description)}</p>

                    <div class="service-actions">

                        <a href="${escapeServiceHTML(fileUrl)}"
                           target="_blank"
                           class="edit-service-btn">
                            View
                        </a>

                        <a href="${escapeServiceHTML(fileUrl)}"
                           download
                           class="edit-service-btn">
                            Download
                        </a>

                        <button
                            class="edit-cv-btn"
                            data-id="${cv.id}">
                            Edit
                        </button>

                        <button
                            class="delete-cv-btn"
                            data-id="${cv.id}">
                            Delete
                        </button>

                    </div>
                </div>
            `;
        }).join('');

    } catch (error) {
        console.error('Load CV Error:', error);
        cvContent.textContent = 'Failed to load CVs.';
    }
}


// EDIT AND DELETE CVS
cvContent.addEventListener('click', async (e) => {

    // EDIT CV
    const editButton = e.target.closest('.edit-cv-btn');

    if (editButton) {
        const id = editButton.dataset.id;

        try {
            const response = await fetch('/api/cv');
            const result = await response.json();

            const cv = result.cvs.find(
                item => String(item.id) === String(id)
            );

            if (!cv) {
                alert('CV not found!');
                return;
            }

            document.getElementById('cvTitle').value =
                cv.title || '';

            document.getElementById('cvDescription').value =
                cv.description || '';

            // File is optional during update
            document.getElementById('cvFile').required = false;

            cvForm.dataset.editId = id;
            cvFormTitle.textContent = 'Update CV';
            cvStatus.textContent =
                'Select a new PDF only if you want to replace the existing file.';

            cvFormContainer.style.display = 'block';
            cvFormContainer.scrollIntoView({ behavior: 'smooth' });

        } catch (error) {
            console.error(error);
            alert('Failed to load CV!');
        }
    }


    // DELETE CV
    const deleteButton = e.target.closest('.delete-cv-btn');

    if (deleteButton) {
        const id = deleteButton.dataset.id;

        if (!confirm('Are you sure you want to delete this CV?')) {
            return;
        }

        try {
            const response = await fetch(`/api/cv/${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (result.success) {
                alert('CV deleted successfully!');
                loadCVs();
            } else {
                alert(result.message || 'Failed to delete CV!');
            }

        } catch (error) {
            console.error(error);
            alert('Failed to delete CV!');
        }
    }
});


// LOAD CVS WHEN DASHBOARD OPENS
loadCVs();
