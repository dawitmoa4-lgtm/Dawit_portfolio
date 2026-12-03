
require('dotenv').config();

const express = require('express');
const path = require('path');
const session = require('express-session');
const bcrypt = require('bcrypt');
const db = require('./config/db');
const multer = require('multer');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

// EMAIL CONFIGURATION
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// PROFILE IMAGE UPLOAD CONFIGURATION
const profileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },

    filename: (req, file, cb) => {
        const uniqueName = 'profile-' + Date.now() + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

// =====================================
// CV PDF UPLOAD CONFIGURATION
// =====================================

const cvStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, 'uploads', 'cv'));
    },

    filename: (req, file, cb) => {
        const uniqueName =
            'cv-' + Date.now() + '-' +
            crypto.randomBytes(4).toString('hex') + '.pdf';

        cb(null, uniqueName);
    }
});

const cvUpload = multer({
    storage: cvStorage,
    limits: {
        fileSize: 10 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();

        if (ext === '.pdf' && file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF files are allowed.'));
        }
    }
});


const profileUpload = multer({
    storage: profileStorage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp/;
        const ext = path.extname(file.originalname).toLowerCase();
        const mime = allowedTypes.test(file.mimetype);

        if (allowedTypes.test(ext) && mime) {
            cb(null, true);
        } else {
            cb(new Error('Only JPG, PNG and WEBP images are allowed.'));
        }
    }
});

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false, // Local development with HTTP
        sameSite: 'strict',
        maxAge: 1000 * 60 * 60
    }
}));

// ===============================
// CERTIFICATE IMAGE UPLOAD
// ===============================

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, 'uploads'));
    },

    filename: function (req, file, cb) {
        const uniqueName =
            Date.now() + '-' +
            Math.round(Math.random() * 1E9) +
            path.extname(file.originalname).toLowerCase();

        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only JPG, PNG and WEBP images are allowed!'));
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Public portfolio
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Admin login page
app.get('/admin/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'login.html'));
});

// Forgot Password Page
app.get('/admin/forgot-password', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'admin', 'forgot-password.html')
    );
});
// Admin login CSS and JavaScript
app.get('/admin/login.css', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'login.css'));
});

app.get('/admin/login.js', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'login.js'));
});

// Admin dashboard files
app.get('/admin/dashboard.css', requireAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'dashboard.css'));
});

app.get('/admin/dashboard.js', requireAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'dashboard.js'));
});

// Admin login API
app.post('/api/admin/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username and password are required.'
            });
        }

        const [admins] = await db.execute(
            'SELECT * FROM admins WHERE username = ? LIMIT 1',
            [username.trim()]
        );

        if (admins.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password.'
            });
        }

        const admin = admins[0];

        const passwordMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password.'
            });
        }

        // Create a new session after successful login
        req.session.regenerate((error) => {
            if (error) {
                console.error(error);

                return res.status(500).json({
                    success: false,
                    message: 'Unable to create login session.'
                });
            }

            req.session.adminId = admin.id;
            req.session.adminUsername = admin.username;

            res.json({
                success: true,
                message: 'Login successful!'
            });
        });

    } catch (error) {
        console.error('Login Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Server error. Please try again.'
        });
    }
});

// Admin authentication middleware
function requireAdmin(req, res, next) {
    if (!req.session.adminId) {
        return res.redirect('/admin/login');
    }

    next();
}

// Protected dashboard route
app.get('/admin/dashboard', requireAdmin, (req, res) => {
    res.sendFile(
        path.join(__dirname, 'admin', 'dashboard.html')
    );
});

// Admin logout
app.post('/api/admin/logout', requireAdmin, (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: 'Logout failed.'
            });
        }

        res.clearCookie('connect.sid');

        res.json({
            success: true,
            message: 'Logged out successfully.'
        });
    });
});

// Test API
app.get('/api/test', (req, res) => {
    res.json({
        message: 'Dawit Portfolio API is working!'
    });
});

// Contact form API
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: 'Please fill in all fields.'
            });
        }

        // Save message in MySQL
        await db.execute(
            `INSERT INTO messages (name, email, subject, message)
             VALUES (?, ?, ?, ?)`,
            [
                name.trim(),
                email.trim(),
                subject.trim(),
                message.trim()
            ]
        );

        // Send email notification
        try {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: process.env.EMAIL_USER,
                replyTo: email.trim(),
                subject: `New Portfolio Message: ${subject}`,
                text: `
You have received a new message from your portfolio.

Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}
                `
            });

            console.log('Email notification sent successfully.');

        } catch (emailError) {
            console.error('Email Error:', emailError.message);
        }

        res.status(201).json({
            success: true,
            message: 'Your message has been sent successfully!'
        });

    } catch (error) {
        console.error('Contact Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Something went wrong. Please try again.'
        });
    }
});


// ===============================
// SKILLS MANAGEMENT API
// ===============================

// Get all skills
app.get('/api/skills', async (req, res) => {
    try {
        const [skills] = await db.execute(
            'SELECT * FROM skills ORDER BY id DESC'
        );

        res.json({
            success: true,
            skills: skills
        });

    } catch (error) {
        console.error('Get Skills Error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Unable to load skills.'
        });
    }
});


// Add new skill (Admin only)
app.post('/api/skills', requireAdmin, async (req, res) => {
    try {
        const { skill_name, skill_level, category } = req.body;

        if (!skill_name || !skill_name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Skill name is required.'
            });
        }

        await db.execute(
            `INSERT INTO skills (skill_name, skill_level, category)
             VALUES (?, ?, ?)`,
            [
                skill_name.trim(),
                skill_level && skill_level.trim()
                    ? skill_level.trim()
                    : null,
                category && category.trim()
                    ? category.trim()
                    : null
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Skill added successfully!'
        });

    } catch (error) {
        console.error('Add Skill Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to add skill.'
        });
    }
});



// Delete Skill (Admin only)
app.delete('/api/skills/:id', requireAdmin, async (req, res) => {
    try {
        const skillId = Number(req.params.id);

        if (!Number.isInteger(skillId) || skillId < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid skill ID.'
            });
        }

        const [result] = await db.execute(
            'DELETE FROM skills WHERE id = ?',
            [skillId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Skill not found.'
            });
        }

        res.json({
            success: true,
            message: 'Skill deleted successfully!'
        });

    } catch (error) {
        console.error('Delete Skill Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to delete skill.'
        });
    }
});


// Update Skill (Admin only)
app.put('/api/skills/:id', requireAdmin, async (req, res) => {
    try {
        const skillId = Number(req.params.id);
        const { skill_name, skill_level, category } = req.body;

        if (!Number.isInteger(skillId) || skillId < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid skill ID.'
            });
        }

        if (!skill_name || !skill_level) {
            return res.status(400).json({
                success: false,
                message: 'Skill name and level are required.'
            });
        }

        const [result] = await db.execute(
            `UPDATE skills
             SET skill_name = ?, skill_level = ?, category = ?
             WHERE id = ?`,
            [
                skill_name.trim(),
                skill_level,
                category ? category.trim() : null,
                skillId
            ]
        );

        if (result.affectedRows === 0) {
            const [existing] = await db.execute(
                'SELECT id FROM skills WHERE id = ?',
                [skillId]
            );

            if (existing.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Skill not found.'
                });
            }
        }

        res.json({
            success: true,
            message: 'Skill updated successfully!'
        });

    } catch (error) {
        console.error('Update Skill Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to update skill.'
        });
    }
});


// =================================
// PROJECTS MANAGEMENT API
// =================================

// Get all projects
app.get('/api/projects', async (req, res) => {
    try {
        const [projects] = await db.execute(
            'SELECT * FROM projects ORDER BY id DESC'
        );

        res.json({
            success: true,
            projects: projects
        });

    } catch (error) {
        console.error('Get Projects Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to load projects.'
        });
    }
});

// Add new project (Admin only)
app.post('/api/projects', requireAdmin, async (req, res) => {
    try {
        const {
            title,
            description,
            technologies,
            image,
            github_link,
            live_link
        } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                message: 'Project title is required.'
            });
        }

        await db.execute(
            `INSERT INTO projects
            (title, description, technologies, image, github_link, live_link)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                title.trim(),
                description || null,
                technologies || null,
                image || null,
                github_link || null,
                live_link || null
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Project added successfully!'
        });

    } catch (error) {
        console.error('Add Project Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to add project.'
        });
    }
});


// Delete Project (Admin only)
app.delete('/api/projects/:id', requireAdmin, async (req, res) => {
    try {
        const projectId = Number(req.params.id);

        if (!Number.isInteger(projectId) || projectId < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid project ID.'
            });
        }

        const [result] = await db.execute(
            'DELETE FROM projects WHERE id = ?',
            [projectId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Project not found.'
            });
        }

        res.json({
            success: true,
            message: 'Project deleted successfully!'
        });

    } catch (error) {
        console.error('Delete Project Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to delete project.'
        });
    }
});

// Update Project (Admin only)
app.put('/api/projects/:id', requireAdmin, async (req, res) => {
    try {
        const projectId = Number(req.params.id);

        const {
            title,
            description,
            technologies,
            image,
            github_link,
            live_link
        } = req.body;

        if (!Number.isInteger(projectId) || projectId < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid project ID.'
            });
        }

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Project title is required.'
            });
        }

        const [result] = await db.execute(
            `UPDATE projects
             SET title = ?,
                 description = ?,
                 technologies = ?,
                 image = ?,
                 github_link = ?,
                 live_link = ?
             WHERE id = ?`,
            [
                title.trim(),
                description || null,
                technologies || null,
                image || null,
                github_link || null,
                live_link || null,
                projectId
            ]
        );

        if (result.affectedRows === 0) {
            const [existing] = await db.execute(
                'SELECT id FROM projects WHERE id = ?',
                [projectId]
            );

            if (existing.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Project not found.'
                });
            }
        }

        res.json({
            success: true,
            message: 'Project updated successfully!'
        });

    } catch (error) {
        console.error('Update Project Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to update project.'
        });
    }
});


// ===============================
// EDUCATION API
// ===============================

// GET all education records
app.get('/api/education', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM education ORDER BY id DESC'
        );

        res.json({
            success: true,
            education: rows
        });

    } catch (error) {
        console.error('Education Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to load education records'
        });
    }
});


// POST new education record
app.post('/api/education', requireAdmin, async (req, res) => {
    try {
        const {
            institution,
            department,
            qualification,
            start_year,
            end_year
        } = req.body;

        if (!institution || !qualification) {
            return res.status(400).json({
                success: false,
                message: 'Institution and qualification are required'
            });
        }

        const sql = `
            INSERT INTO education
            (institution, department, qualification, start_year, end_year)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await db.query(sql, [
            institution,
            department || null,
            qualification,
            start_year || null,
            end_year || null
        ]);

        res.status(201).json({
            success: true,
            message: 'Education added successfully!',
            educationId: result.insertId
        });

    } catch (error) {
        console.error('Add Education Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to add education'
        });
    }
});


// ======================================
// UPDATE EDUCATION
// ======================================

app.put('/api/education/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const {
            institution,
            department,
            qualification,
            start_year,
            end_year
        } = req.body;

        if (!institution || !qualification) {
            return res.status(400).json({
                success: false,
                message: 'Institution and qualification are required'
            });
        }

        const sql = `
            UPDATE education
            SET institution = ?,
                department = ?,
                qualification = ?,
                start_year = ?,
                end_year = ?
            WHERE id = ?
        `;

        const [result] = await db.query(sql, [
            institution,
            department || null,
            qualification,
            start_year || null,
            end_year || null,
            id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Education record not found'
            });
        }

        res.json({
            success: true,
            message: 'Education updated successfully!'
        });

    } catch (error) {
        console.error('Update Education Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to update education'
        });
    }
});


// ======================================
// DELETE EDUCATION
// ======================================

app.delete('/api/education/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            'DELETE FROM education WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Education record not found'
            });
        }

        res.json({
            success: true,
            message: 'Education deleted successfully!'
        });

    } catch (error) {
        console.error('Delete Education Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete education'
        });
    }
});


// ======================================
// EXPERIENCE MANAGEMENT API
// ======================================

// GET all experience records
app.get('/api/experience', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM experience ORDER BY id DESC'
        );

        res.json({
            success: true,
            experience: rows
        });

    } catch (error) {
        console.error('Experience Load Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to load experience records'
        });
    }
});


// POST new experience
app.post('/api/experience', requireAdmin, async (req, res) => {
    try {
        const {
            company,
            position,
            description,
            start_date,
            end_date
        } = req.body;

        if (!company || !position) {
            return res.status(400).json({
                success: false,
                message: 'Company and position are required'
            });
        }

        const sql = `
            INSERT INTO experience
            (company, position, description, start_date, end_date)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await db.query(sql, [
            company,
            position,
            description || null,
            start_date || null,
            end_date || null
        ]);

        res.status(201).json({
            success: true,
            message: 'Experience added successfully!',
            experienceId: result.insertId
        });

    } catch (error) {
        console.error('Experience Add Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to add experience'
        });
    }
});


// ===============================
// EDUCATION API
// ===============================

// GET all education records
app.get('/api/education', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM education ORDER BY id DESC'
        );

        res.json({
            success: true,
            education: rows
        });

    } catch (error) {
        console.error('Education Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to load education records'
        });
    }
});


 // POST - Add Education
app.post('/api/education', requireAdmin, async (req, res) => {
    try {
        const {
            institution,
            department,
            qualification,
            start_year,
            end_year
        } = req.body;

        if (!institution || !qualification) {
            return res.status(400).json({
                success: false,
                message: 'Institution and Qualification are required'
            });
        }

        const sql = `
            INSERT INTO education
            (institution, department, qualification, start_year, end_year)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await db.query(sql, [
            institution,
            department,
            qualification,
            start_year,
            end_year
        ]);

        res.status(201).json({
            success: true,
            message: 'Education added successfully!',
            educationId: result.insertId
        });

    } catch (error) {
        console.error('Add Education Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to add education'
        });
    }
});


// =====================================
// UPDATE EDUCATION
// =====================================

app.put('/api/education/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const {
            institution,
            department,
            qualification,
            start_year,
            end_year
        } = req.body;

        if (!institution || !qualification) {
            return res.status(400).json({
                success: false,
                message: 'Institution and Qualification are required'
            });
        }

        const sql = `
            UPDATE education
            SET institution = ?,
                department = ?,
                qualification = ?,
                start_year = ?,
                end_year = ?
            WHERE id = ?
        `;

        const [result] = await db.query(sql, [
            institution,
            department,
            qualification,
            start_year,
            end_year,
            id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Education record not found'
            });
        }

        res.json({
            success: true,
            message: 'Education updated successfully!'
        });

    } catch (error) {
        console.error('Update Education Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to update education'
        });
    }
});


// =====================================
// DELETE EDUCATION
// =====================================

app.delete('/api/education/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            'DELETE FROM education WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Education record not found'
            });
        }

        res.json({
            success: true,
            message: 'Education deleted successfully!'
        });

    } catch (error) {
        console.error('Delete Education Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete education'
        });
    }
});


// =====================================
// EXPERIENCE API - GET ALL
// =====================================

app.get('/api/experience', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM experience ORDER BY id DESC'
        );

        res.json({
            success: true,
            experience: rows
        });

    } catch (error) {
        console.error('Experience Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to load experience records'
        });
    }
});


// =====================================
// ADD EXPERIENCE API
// =====================================

app.post('/api/experience', requireAdmin, async (req, res) => {
    try {
        const {
            company,
            position,
            description,
            start_date,
            end_date
        } = req.body;

        if (!company || !position) {
            return res.status(400).json({
                success: false,
                message: 'Company and Position are required'
            });
        }

        const sql = `
            INSERT INTO experience
            (company, position, description, start_date, end_date)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await db.query(sql, [
            company,
            position,
            description || null,
            start_date || null,
            end_date || null
        ]);

        res.status(201).json({
            success: true,
            message: 'Experience added successfully!',
            experienceId: result.insertId
        });

    } catch (error) {
        console.error('Add Experience Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to add experience'
        });
    }
});


// =====================================
// UPDATE EXPERIENCE API
// =====================================

app.put('/api/experience/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const {
            company,
            position,
            description,
            start_date,
            end_date
        } = req.body;

        if (!company || !position) {
            return res.status(400).json({
                success: false,
                message: 'Company and Position are required'
            });
        }

        const sql = `
            UPDATE experience
            SET company = ?,
                position = ?,
                description = ?,
                start_date = ?,
                end_date = ?
            WHERE id = ?
        `;

        const [result] = await db.query(sql, [
            company,
            position,
            description || null,
            start_date || null,
            end_date || null,
            id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Experience record not found'
            });
        }

        res.json({
            success: true,
            message: 'Experience updated successfully!'
        });

    } catch (error) {
        console.error('Update Experience Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to update experience'
        });
    }
});


// =====================================
// DELETE EXPERIENCE API
// =====================================

app.delete('/api/experience/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            'DELETE FROM experience WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Experience record not found'
            });
        }

        res.json({
            success: true,
            message: 'Experience deleted successfully!'
        });

    } catch (error) {
        console.error('Delete Experience Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete experience'
        });
    }
});


// =====================================
// CERTIFICATES API - GET ALL
// =====================================

app.get('/api/certificates', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM certificates ORDER BY id DESC'
        );

        res.json({
            success: true,
            certificates: rows
        });

    } catch (error) {
        console.error('Certificates Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to load certificates'
        });
    }
});


// =====================================
// ADD CERTIFICATE API
// =====================================

app.post('/api/certificates', requireAdmin,upload.single('certificateFile'),
    async (req, res) => {
    try {
       const { title, issuer, issue_date } = req.body;

const certificate_file = req.file
    ? `/uploads/${req.file.filename}`
    : null;

        if (!title || !issuer) {
            return res.status(400).json({
                success: false,
                message: 'Title and Issuer are required'
            });
        }

        const sql = `
            INSERT INTO certificates
            (title, issuer, certificate_file, issue_date)
            VALUES (?, ?, ?, ?)
        `;

        const [result] = await db.query(sql, [
            title,
            issuer,
            certificate_file || null,
            issue_date || null
        ]);

        res.status(201).json({
            success: true,
            message: 'Certificate added successfully!',
            certificateId: result.insertId
        });

    } catch (error) {
        console.error('Add Certificate Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to add certificate'
        });
    }
});

// UPDATE CERTIFICATE
app.put(
    '/api/certificates/:id',
    requireAdmin,
    upload.single('certificateFile'),
    async (req, res) => {
    try {
        const { title, issuer, issue_date } = req.body;

const certificate_file = req.file
    ? `/uploads/${req.file.filename}`
    : null;

        if (!title || !issuer) {
            return res.status(400).json({
                success: false,
                message: 'Title and Issuer are required'
            });
        }

        const sql = `
            UPDATE certificates
            SET title = ?,
                issuer = ?,
                certificate_file = ?,
                issue_date = ?
            WHERE id = ?
        `;

        const [result] = await db.query(sql, [
            title,
            issuer,
            certificate_file,
            issue_date || null,
            id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Certificate not found'
            });
        }

        res.json({
            success: true,
            message: 'Certificate updated successfully!'
        });

    } catch (error) {
        console.error('Update Certificate Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to update certificate'
        });
    }
});


// DELETE CERTIFICATE
app.delete('/api/certificates/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            'DELETE FROM certificates WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Certificate not found'
            });
        }

        res.json({
            success: true,
            message: 'Certificate deleted successfully!'
        });

    } catch (error) {
        console.error('Delete Certificate Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete certificate'
        });
    }
});


// ===============================
// SERVICES MANAGEMENT API
// ===============================

// GET ALL SERVICES
app.get('/api/services', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM services ORDER BY id DESC'
        );

        res.json({
            success: true,
            services: rows
        });

    } catch (error) {
        console.error('Services Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to load services'
        });
    }
});


// ADD NEW SERVICE
app.post('/api/services', requireAdmin, async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({
                success: false,
                message: 'Title and Description are required'
            });
        }

        const sql = `
            INSERT INTO services (title, description)
            VALUES (?, ?)
        `;

        const [result] = await db.query(sql, [
            title,
            description
        ]);

        res.status(201).json({
            success: true,
            message: 'Service added successfully!',
            serviceId: result.insertId
        });

    } catch (error) {
        console.error('Add Service Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to add service'
        });
    }
});


 // ===============================
// UPDATE SERVICE
// ===============================

app.put('/api/services/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({
                success: false,
                message: 'Title and Description are required'
            });
        }

        const [result] = await db.query(
            `UPDATE services
             SET title = ?, description = ?
             WHERE id = ?`,
            [title, description, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }

        res.json({
            success: true,
            message: 'Service updated successfully!'
        });

    } catch (error) {
        console.error('Update Service Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to update service'
        });
    }
});


// ===============================
// DELETE SERVICE
// ===============================

app.delete('/api/services/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            'DELETE FROM services WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }

        res.json({
            success: true,
            message: 'Service deleted successfully!'
        });

    } catch (error) {
        console.error('Delete Service Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete service'
        });
    }
});

// =====================================
// CV MANAGEMENT API
// =====================================

const fs = require('fs');


// GET ALL CVS
app.get('/api/cv', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM cvs ORDER BY id DESC'
        );

        res.json({
            success: true,
            cvs: rows
        });

    } catch (error) {
        console.error('Load CV Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to load CVs'
        });
    }
});


// ADD NEW CV
app.post('/api/cv', requireAdmin, cvUpload.single('cvFile'), async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !description || !req.file) {
            if (req.file) {
                await fs.promises.unlink(req.file.path);
            }

            return res.status(400).json({
                success: false,
                message: 'Title, description and PDF file are required.'
            });
        }

        const cvFile = `/uploads/cv/${req.file.filename}`;

        const [result] = await db.query(
            `INSERT INTO cvs (title, description, cv_file)
             VALUES (?, ?, ?)`,
            [title, description, cvFile]
        );

        res.status(201).json({
            success: true,
            message: 'CV uploaded successfully!',
            cvId: result.insertId
        });

    } catch (error) {
        if (req.file) {
            await fs.promises.unlink(req.file.path).catch(() => {});
        }

        console.error('Add CV Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to upload CV'
        });
    }
});


// UPDATE CV
app.put('/api/cv/:id', requireAdmin, cvUpload.single('cvFile'), async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description } = req.body;

        if (!title || !description) {
            if (req.file) {
                await fs.promises.unlink(req.file.path);
            }

            return res.status(400).json({
                success: false,
                message: 'Title and description are required.'
            });
        }

        const [existing] = await db.query(
            'SELECT * FROM cvs WHERE id = ?',
            [id]
        );

        if (existing.length === 0) {
            if (req.file) {
                await fs.promises.unlink(req.file.path);
            }

            return res.status(404).json({
                success: false,
                message: 'CV not found.'
            });
        }

        const oldCV = existing[0];

        const cvFile = req.file
            ? `/uploads/cv/${req.file.filename}`
            : oldCV.cv_file;

        await db.query(
            `UPDATE cvs
             SET title = ?, description = ?, cv_file = ?
             WHERE id = ?`,
            [title, description, cvFile, id]
        );

        // Delete old PDF only after successful update
        if (req.file && oldCV.cv_file) {
            const oldFileName = path.basename(oldCV.cv_file);
            const oldFilePath = path.join(
                __dirname, 'uploads', 'cv', oldFileName
            );

            await fs.promises.unlink(oldFilePath).catch(() => {});
        }

        res.json({
            success: true,
            message: 'CV updated successfully!'
        });

    } catch (error) {
        if (req.file) {
            await fs.promises.unlink(req.file.path).catch(() => {});
        }

        console.error('Update CV Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to update CV'
        });
    }
});


// DELETE CV
app.delete('/api/cv/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await db.query(
            'SELECT * FROM cvs WHERE id = ?',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'CV not found.'
            });
        }

        await db.query(
            'DELETE FROM cvs WHERE id = ?',
            [id]
        );

        // Remove PDF file from uploads/cv
        if (rows[0].cv_file) {
            const fileName = path.basename(rows[0].cv_file);

            const filePath = path.join(
                __dirname, 'uploads', 'cv', fileName
            );

            await fs.promises.unlink(filePath).catch(() => {});
        }

        res.json({
            success: true,
            message: 'CV deleted successfully!'
        });

    } catch (error) {
        console.error('Delete CV Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete CV'
        });
    }
});


 // =====================================
// SOCIAL LINKS MANAGEMENT API
// =====================================

// GET ALL SOCIAL LINKS
app.get('/api/social-links', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM social_links ORDER BY id DESC'
        );

        res.json({
            success: true,
            socialLinks: rows
        });

    } catch (error) {
        console.error('Social Links Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to load social links'
        });
    }
});


// ADD NEW SOCIAL LINK
app.post('/api/social-links', requireAdmin, async (req, res) => {
    try {
        const { platform, url } = req.body;

        if (!platform || !url) {
            return res.status(400).json({
                success: false,
                message: 'Platform and URL are required'
            });
        }

        const sql = `
            INSERT INTO social_links (platform, url)
            VALUES (?, ?)
        `;

        const [result] = await db.query(sql, [
            platform.trim(),
            url.trim()
        ]);

        res.status(201).json({
            success: true,
            message: 'Social link added successfully!',
            socialLinkId: result.insertId
        });

    } catch (error) {
        console.error('Add Social Link Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to add social link'
        });
    }
});

// UPDATE SOCIAL LINK
app.put('/api/social-links/:id', requireAdmin, async (req, res) => {
    try {
        const { platform, url } = req.body;
        const { id } = req.params;

        if (!platform || !url) {
            return res.status(400).json({
                success: false,
                message: 'Platform and URL are required'
            });
        }

        const [result] = await db.query(
            `UPDATE social_links
             SET platform = ?, url = ?
             WHERE id = ?`,
            [platform.trim(), url.trim(), id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Social link not found'
            });
        }

        res.json({
            success: true,
            message: 'Social link updated successfully!'
        });

    } catch (error) {
        console.error('Update Social Link Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update social link'
        });
    }
});


// DELETE SOCIAL LINK
app.delete('/api/social-links/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            'DELETE FROM social_links WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Social link not found'
            });
        }

        res.json({
            success: true,
            message: 'Social link deleted successfully!'
        });

    } catch (error) {
        console.error('Delete Social Link Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete social link'
        });
    }
});

// ===============================
// GET ALL MESSAGES
// ===============================

app.get('/api/messages', requireAdmin, async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM messages ORDER BY created_at DESC'
        );

        res.json({
            success: true,
            messages: rows
        });

    } catch (error) {
        console.error('Messages Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to load messages'
        });
    }
});

// REPLY TO MESSAGE BY EMAIL
app.post('/api/messages/:id/reply', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { reply } = req.body;

        if (!reply || !reply.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please write your reply.'
            });
        }

        const [rows] = await db.execute(
            'SELECT name, email, subject FROM messages WHERE id = ?',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Message not found.'
            });
        }

        const recipient = rows[0];

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: recipient.email,
            replyTo: process.env.EMAIL_USER,
            subject: `Re: ${recipient.subject || 'Your Message'}`,
            text: `Hello ${recipient.name},\n\n${reply.trim()}\n\nRegards,\nDawit Moa`
        });

        res.json({
            success: true,
            message: 'Reply sent successfully!'
        });

    } catch (error) {
        console.error('Reply Email Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to send reply.'
        });
    }
});

// ===============================
// DELETE MESSAGE
// ===============================

app.delete('/api/messages/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            'DELETE FROM messages WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        res.json({
            success: true,
            message: 'Message deleted successfully!'
        });

    } catch (error) {
        console.error('Delete Message Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete message'
        });
    }
});

// ===================================
// DASHBOARD STATISTICS API
// ===================================

app.get('/api/dashboard-stats', requireAdmin, async (req, res) => {
    try {
        const [
            [projects],
            [skills],
            [messages],
            [certificates],
            [experience],
            [education]
        ] = await Promise.all([
            db.query('SELECT COUNT(*) AS total FROM projects'),
            db.query('SELECT COUNT(*) AS total FROM skills'),
            db.query('SELECT COUNT(*) AS total FROM messages'),
            db.query('SELECT COUNT(*) AS total FROM certificates'),
            db.query('SELECT COUNT(*) AS total FROM experience'),
            db.query('SELECT COUNT(*) AS total FROM education')
        ]);

        res.json({
            success: true,
            stats: {
                projects: projects[0].total,
                skills: skills[0].total,
                messages: messages[0].total,
                certificates: certificates[0].total,
                experience: experience[0].total,
                education: education[0].total
            }
        });

    } catch (error) {
        console.error('Dashboard Statistics Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to load dashboard statistics'
        });
    }
});


// ADMIN FORGOT PASSWORD API
app.post('/api/admin/forgot-password', async (req, res) => {
    try {
        const { email, recoveryKey, newPassword } = req.body;

        // Validate input
        if (!email || !recoveryKey || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required.'
            });
        }

        if (typeof email !== 'string' ||
            typeof recoveryKey !== 'string' ||
            typeof newPassword !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Invalid input.'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 8 characters.'
            });
        }

        // Check recovery key configuration
        const savedRecoveryKey = process.env.ADMIN_RECOVERY_KEY;

        if (!savedRecoveryKey) {
            return res.status(500).json({
                success: false,
                message: 'Recovery configuration is missing.'
            });
        }

        // Secure recovery key comparison
        const savedKeyBuffer = Buffer.from(savedRecoveryKey, 'utf8');
        const enteredKeyBuffer = Buffer.from(recoveryKey, 'utf8');

        if (
            savedKeyBuffer.length !== enteredKeyBuffer.length ||
            !crypto.timingSafeEqual(savedKeyBuffer, enteredKeyBuffer)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email or recovery key.'
            });
        }

        // Find admin by email
        const [admins] = await db.execute(
            'SELECT id FROM admins WHERE email = ? LIMIT 1',
            [email.trim()]
        );

        if (admins.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email or recovery key.'
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        // Update admin password
        await db.execute(
            'UPDATE admins SET password = ? WHERE id = ?',
            [hashedPassword, admins[0].id]
        );

        return res.status(200).json({
            success: true,
            message: 'Password reset successfully.'
        });

    } catch (error) {
        console.error('Forgot password error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Something went wrong. Please try again.'
        });
    }
});


// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
// GET PROFILE
app.get('/api/profile', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM profile WHERE id = 1'
        );

        res.json({
            success: true,
            profile: rows[0] || null
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch profile'
        });
    }
});


// UPDATE PROFILE INFORMATION
app.put('/api/profile', async (req, res) => {
    try {
        const {
           full_name,
           title,
           home_intro,
           biography,
           email,
           phone,
           location
        } = req.body;

        if (!full_name || !full_name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Full name is required.'
            });
        }

        await db.query(
            `UPDATE profile
             SET full_name = ?,
                 title = ?,
                 home_intro = ?,
                 biography = ?,
                 email = ?,
                 phone = ?,
                 location = ?
             WHERE id = 1`,
            [
                full_name.trim(),
                title || '',
                home_intro || '',
                biography || '',
                email || '',
                phone || '',
                location || ''
            ]
        );

        res.json({
            success: true,
            message: 'Profile information updated successfully.'
        });

    } catch (error) {
        console.error('Profile update error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to update profile.'
        });
    }
});


// UPDATE PROFILE IMAGE
app.post('/api/profile/image', profileUpload.single('profile_image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please select an image'
            });
        }

        const imagePath = '/uploads/' + req.file.filename;

        await db.query(
            'UPDATE profile SET profile_image = ? WHERE id = 1',
            [imagePath]
        );

        res.json({
            success: true,
            message: 'Profile image updated successfully',
            image: imagePath
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Profile image upload failed'
        });
    }
});