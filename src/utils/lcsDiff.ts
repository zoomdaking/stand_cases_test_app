import { DiffResult } from '../types/session';

export class LCSDiff {
  static findLCS<T>(seqA: T[], seqB: T[]): T[] {
    const m = seqA.length;
    const n = seqB.length;
    const dp: number[][] = Array(m + 1)
      .fill(null)
      .map(() => Array(n + 1).fill(0));

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (seqA[i - 1] === seqB[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
    }

    const lcs: T[] = [];
    let i = m,
      j = n;
    while (i > 0 && j > 0) {
      if (seqA[i - 1] === seqB[j - 1]) {
        lcs.unshift(seqA[i - 1]);
        i--;
        j--;
      } else if (dp[i - 1][j] > dp[i][j - 1]) {
        i--;
      } else {
        j--;
      }
    }

    return lcs;
  }

  static calculateSimilarity<T>(seqA: T[], seqB: T[]): number {
    const lcs = this.findLCS(seqA, seqB);
    const maxLength = Math.max(seqA.length, seqB.length);
    return maxLength === 0 ? 0 : (2 * lcs.length) / (seqA.length + seqB.length);
  }

  static generateDiff<T>(seqA: T[], seqB: T[]): DiffResult[] {
    const m = seqA.length;
    const n = seqB.length;
    const dp: number[][] = Array(m + 1)
      .fill(null)
      .map(() => Array(n + 1).fill(0));

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (seqA[i - 1] === seqB[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
    }

    const diff: DiffResult[] = [];
    let i = m,
      j = n;

    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && seqA[i - 1] === seqB[j - 1]) {
        diff.unshift({
          type: 'same',
          valueA: String(seqA[i - 1]),
          valueB: String(seqB[j - 1]),
          positionA: i - 1,
          positionB: j - 1,
        });
        i--;
        j--;
      } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
        diff.unshift({
          type: 'insert',
          valueB: String(seqB[j - 1]),
          positionB: j - 1,
        });
        j--;
      } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
        diff.unshift({
          type: 'delete',
          valueA: String(seqA[i - 1]),
          positionA: i - 1,
        });
        i--;
      }
    }

    return diff;
  }
}
