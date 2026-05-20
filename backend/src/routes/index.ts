import { Router, type IRouter } from "express";
import healthRouter from "./health";
import profileRouter from "./profile";
import mealsRouter from "./meals";
import workoutsRouter from "./workouts";
import weightRouter from "./weight";
import dashboardRouter from "./dashboard";
import analyticsRouter from "./analytics";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(profileRouter);
router.use(mealsRouter);
router.use(workoutsRouter);
router.use(weightRouter);
router.use(dashboardRouter);
router.use(analyticsRouter);
router.use(aiRouter);

export default router;
