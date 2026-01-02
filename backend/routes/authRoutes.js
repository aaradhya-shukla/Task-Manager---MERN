import express from 'express';
import {
    registerUser,
    loginUser,
    getUserProfile,
    updateUserProfile
} from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js'
import validateRequest from '../middlewares/validationMiddleware.js';
import { userLoginSchema, userRegisterSchema, userUpdateSchema  } from '../validation/validationSchema.js';
import upload from '../middlewares/uploadMiddleware.js';
const router = express.Router();

//Auth Routes
router.post('/register', validateRequest(userRegisterSchema), registerUser);
router.post('/login', validateRequest(userLoginSchema),loginUser);
router.get('/profile', protect, getUserProfile);
router.put('/profile',protect, validateRequest(userUpdateSchema), updateUserProfile);

router.post('/upload-image', upload.single("image"), (req,res) => {
    if(!req.file){
        return res.status(400).json({
            success: false,
            message: "no file was uploaded"
        })
    }
    const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${ req.file.filename}`;
    res.status(200).json({imageUrl});
});


export default router;