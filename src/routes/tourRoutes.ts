import express from 'express';
import {
    getAllTours,
    createTour,
    getTour,
    updateTour,
    deleteTour,
    aliasTopTours,
    getTourStats
} from '../controllers/tourController';
import { protect, restrictTo } from '../controllers/authController';

/* 1) ROUTER */
export const router = express.Router();


/* 2) ROUTES */
router.route('/top-5-cheap').get(aliasTopTours, getAllTours);

router.route('/')
.get(protect, getAllTours)
.post(createTour);

router.route('/tour-stats').get(getTourStats);

router.route('/:id')
.get(getTour)
.patch(updateTour)
.delete(protect, restrictTo('admin'),deleteTour);

