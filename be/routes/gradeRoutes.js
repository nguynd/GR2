const express = require('express');
const router = express.Router();
const gradeController = require('../controllers/gradeController');
const gradeConfigController = require('../controllers/gradeConfigController');
const { authorizeClassAccess } = require('../middleware/authMiddleware');

// Grade routes - cần kiểm tra quyền truy cập class
router.post('/', authorizeClassAccess, gradeController.createGrade);
router.put('/:id', gradeController.updateGrade);
router.delete('/:id', gradeController.deleteGrade);
router.get('/class/:classId', authorizeClassAccess, gradeController.getGradesByClass);
router.get('/class/:classId/student/:studentId', authorizeClassAccess, gradeController.getGradesByStudent);

// Grade config routes - cần kiểm tra quyền truy cập class
router.get('/class/:classId/config', authorizeClassAccess, gradeConfigController.getGradeConfig);
router.put('/class/:classId/config', authorizeClassAccess, gradeConfigController.updateGradeConfig);
router.post('/class/:classId/config/default', authorizeClassAccess, gradeConfigController.createDefaultConfig);

module.exports = router;
