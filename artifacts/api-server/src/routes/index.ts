import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import uploadRouter from "./upload";
import commentsRouter from "./comments";
import searchRouter from "./search";
import adminRouter from "./admin";
import flagsRouter from "./flags";
import difficultyRouter from "./difficulty";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(uploadRouter);
router.use(commentsRouter);
router.use(searchRouter);
router.use(adminRouter);
router.use(flagsRouter);
router.use(difficultyRouter);

export default router;
