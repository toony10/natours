import express from 'express';
import {signUp  } from '../controllers/userController';

/* 1) ROUTER */
export const router = express.Router();

/* 4) Routes */
router.post('/signup', signUp);

// router
//     .route('/')
// .get(getAllUsers)
// .post(createUser);

// router
//     .route('/:id')
// .get(getUser)
// .patch(updateUser)
// .delete(deleteUser);