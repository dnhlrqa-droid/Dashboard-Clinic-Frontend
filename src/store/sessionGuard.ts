


let sessionLocked: boolean = false;

export const sessionGuard = {
    isSessionLocked: () => sessionLocked,
    lockSession: () => {
        sessionLocked = true;
    },
    unlockSession: () => {
        sessionLocked = false;
    }
};