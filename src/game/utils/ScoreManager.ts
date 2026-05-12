const HIGH_SCORE_KEY = 'flappy-ship-highscore';

export class ScoreManager {
    static getHighScore(): number {
        return parseInt(localStorage.getItem(HIGH_SCORE_KEY) ?? '0', 10);
    }

    static saveHighScore(score: number): void {
        if (score > ScoreManager.getHighScore()) {
            localStorage.setItem(HIGH_SCORE_KEY, score.toString());
        }
    }
}
