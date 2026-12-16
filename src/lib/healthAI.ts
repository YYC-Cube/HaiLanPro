/**
 * HaiLan Local AI Health Analysis Engine
 *
 * Performs privacy-preserving health data analysis entirely on-device.
 * All computations run in the browser — no data leaves the client.
 *
 * Analysis pipeline:
 *   1. NLP extraction — parse medical record text for biomarkers
 *   2. Biomarker scoring — compare values against clinical reference ranges
 *   3. Risk assessment — calculate composite risk scores
 *   4. Trend analysis — detect changes across multiple records
 *   5. Recommendation generation — produce personalized health insights
 *
 * Production upgrade (Phase 3+):
 *   - Replace heuristic engine with TensorFlow.js ONNX models
 *   - Load quantized clinical prediction models from IndexedDB
 *   - Implement federated learning aggregation
 */

import type { DecryptedVaultRecord } from '@/services/medicalVault.service';

// ─── Types ──────────────────────────────────────────────────────────────────────

export interface Biomarker {
  name: string;
  value: number;
  unit: string;
  referenceRange: { low: number; high: number };
  status: 'normal' | 'borderline' | 'abnormal';
  category: string;
}

export interface HealthInsight {
  title: string;
  description: string;
  severity: 'info' | 'positive' | 'warning' | 'critical';
  confidence: number;
  relatedBiomarkers: string[];
}

export interface TrendPoint {
  date: string;
  score: number;
  label: string;
}

export interface HealthAnalysisResult {
  /** Overall health score (0-100) */
  overallScore: number;
  /** Score confidence percentage */
  confidence: number;
  /** Trend direction */
  trend: 'improving' | 'stable' | 'declining';
  /** Extracted biomarkers */
  biomarkers: Biomarker[];
  /** AI-generated insights */
  insights: HealthInsight[];
  /** Health trend over time */
  trendData: TrendPoint[];
  /** Categorized risk scores */
  riskScores: { category: string; score: number; label: string }[];
  /** Top recommendation */
  recommendation: string;
  /** Status tags */
  tags: string[];
  /** Analysis timestamp */
  analyzedAt: string;
  /** Processing time in ms */
  processingTimeMs: number;
  /** Number of records analyzed */
  recordsAnalyzed: number;
}

// ─── Biomarker Reference Ranges ─────────────────────────────────────────────────

const BIOMARKER_PATTERNS: {
  regex: RegExp;
  name: string;
  unit: string;
  range: { low: number; high: number };
  category: string;
}[] = [
  // Cardiovascular
  { regex: /静息心率[：:]\s*(\d+)\s*bpm/i, name: '静息心率', unit: 'bpm', range: { low: 60, high: 100 }, category: '心血管' },
  { regex: /HRV[^：:]*[：:]\s*(\d+)\s*ms/i, name: 'HRV (心率变异性)', unit: 'ms', range: { low: 20, high: 100 }, category: '心血管' },
  { regex: /QTc[^：:]*[：:]\s*(\d+)\s*ms/i, name: 'QTc 间期', unit: 'ms', range: { low: 350, high: 450 }, category: '心血管' },
  { regex: /射血分数[：:]\s*(\d+)\s*%/i, name: '左室射血分数', unit: '%', range: { low: 55, high: 75 }, category: '心血管' },
  { regex: /NT-proBNP[：:]\s*(\d+)\s*pg\/mL/i, name: 'NT-proBNP', unit: 'pg/mL', range: { low: 0, high: 125 }, category: '心血管' },

  // Neurology
  { regex: /灰质体积[^P]*P(\d+)/i, name: '灰质体积百分位', unit: 'percentile', range: { low: 25, high: 100 }, category: '神经系统' },
  { regex: /FA\s*均值[）)：:]\s*([\d.]+)/i, name: '白质完整性 (FA)', unit: '', range: { low: 0.4, high: 0.7 }, category: '神经系统' },
  { regex: /海马体积[：:][^/]*?(\d+\.?\d*)\s*cm/i, name: '海马体积', unit: 'cm³', range: { low: 3.0, high: 5.0 }, category: '神经系统' },
  { regex: /工作记忆[：:]\s*P(\d+)/i, name: '工作记忆', unit: 'percentile', range: { low: 25, high: 100 }, category: '认知' },
  { regex: /处理速度[：:]\s*P(\d+)/i, name: '处理速度', unit: 'percentile', range: { low: 25, high: 100 }, category: '认知' },
  { regex: /注意力[^：:]*[：:]\s*P(\d+)/i, name: '注意力持续', unit: 'percentile', range: { low: 25, high: 100 }, category: '认知' },

  // Genomics
  { regex: /端粒长度[：:]\s*([\d.]+)\s*kb/i, name: '端粒长度', unit: 'kb', range: { low: 5.0, high: 15.0 }, category: '基因组' },
  { regex: /CIN\s*评分[：:]\s*([\d.]+)/i, name: 'CIN 评分', unit: '', range: { low: 0, high: 0.1 }, category: '基因组' },
  { regex: /DunedinPACE[^：:]*[：:]\s*([\d.]+)/i, name: 'DunedinPACE', unit: '', range: { low: 0.5, high: 1.2 }, category: '衰老' },
  { regex: /生物学年龄[^：:]*[：:]\s*([+-]?\d+\.?\d*)\s*年/i, name: '生物年龄差', unit: '年', range: { low: -10, high: 5 }, category: '衰老' },

  // General
  { regex: /10年心血管事件风险[：:]\s*([\d.]+)\s*%/i, name: '10年心血管风险', unit: '%', range: { low: 0, high: 10 }, category: '风险评估' },
  { regex: /房颤风险评分[：:]\s*([\d.]+)/i, name: '房颤风险', unit: '/10', range: { low: 0, high: 3 }, category: '风险评估' },
];

// ─── Engine ─────────────────────────────────────────────────────────────────────

export const HealthAIEngine = {
  /**
   * Run a full health analysis on decrypted vault records.
   * All processing happens locally in the browser.
   */
  async analyze(
    records: DecryptedVaultRecord[],
    onProgress?: (step: string, progress: number) => void
  ): Promise<HealthAnalysisResult> {
    const startTime = performance.now();

    // ── Step 1: Extract biomarkers from all records ────────────────────────
    onProgress?.('提取生物标志物...', 10);
    const allBiomarkers: Biomarker[] = [];

    for (const record of records) {
      if (!record.content) continue;
      const extracted = this._extractBiomarkers(record.content);
      allBiomarkers.push(...extracted);
    }

    // Deduplicate, keeping the most recent value
    const uniqueBiomarkers = this._deduplicateBiomarkers(allBiomarkers);
    onProgress?.(`已提取 ${uniqueBiomarkers.length} 个生物标志物`, 30);

    // Small yield to keep UI responsive
    await new Promise((r) => setTimeout(r, 50));

    // ── Step 2: Calculate risk scores by category ──────────────────────────
    onProgress?.('计算分类风险评分...', 45);
    const riskScores = this._calculateRiskScores(uniqueBiomarkers);
    await new Promise((r) => setTimeout(r, 50));

    // ── Step 3: Compute overall health score ──────────────────────────────
    onProgress?.('计算综合健康指数...', 60);
    const overallScore = this._computeOverallScore(uniqueBiomarkers, riskScores);
    await new Promise((r) => setTimeout(r, 50));

    // ── Step 4: Generate insights ────────────────────────────────────────
    onProgress?.('生成 AI 健康洞察...', 75);
    const insights = this._generateInsights(uniqueBiomarkers, riskScores, records);
    await new Promise((r) => setTimeout(r, 50));

    // ── Step 5: Trend analysis ──────────────────────────────────────────
    onProgress?.('执行趋势分析...', 85);
    const trendData = this._analyzeTrends(records);
    const trend = this._determineTrend(trendData);

    // ── Step 6: Generate recommendation ────────────────────────────────
    onProgress?.('生成个性化建议...', 92);
    const recommendation = this._generateRecommendation(
      overallScore,
      uniqueBiomarkers,
      insights
    );
    const tags = this._generateTags(overallScore, trend, insights);

    const processingTimeMs = Math.round(performance.now() - startTime);
    onProgress?.(`分析完成 (${processingTimeMs}ms)`, 100);

    return {
      overallScore,
      confidence: Math.min(98, 70 + uniqueBiomarkers.length * 3),
      trend,
      biomarkers: uniqueBiomarkers,
      insights,
      trendData,
      riskScores,
      recommendation,
      tags,
      analyzedAt: new Date().toISOString(),
      processingTimeMs,
      recordsAnalyzed: records.length,
    };
  },

  // ─── Internal Methods ───────────────────────────────────────────────────────

  _extractBiomarkers(content: string): Biomarker[] {
    const results: Biomarker[] = [];

    for (const pattern of BIOMARKER_PATTERNS) {
      const match = content.match(pattern.regex);
      if (match) {
        const value = parseFloat(match[1]);
        if (!isNaN(value)) {
          const status = this._evaluateStatus(value, pattern.range);
          results.push({
            name: pattern.name,
            value,
            unit: pattern.unit,
            referenceRange: pattern.range,
            status,
            category: pattern.category,
          });
        }
      }
    }

    return results;
  },

  _evaluateStatus(
    value: number,
    range: { low: number; high: number }
  ): 'normal' | 'borderline' | 'abnormal' {
    const margin = (range.high - range.low) * 0.1; // 10% margin for borderline
    if (value >= range.low && value <= range.high) return 'normal';
    if (
      value >= range.low - margin &&
      value <= range.high + margin
    )
      return 'borderline';
    return 'abnormal';
  },

  _deduplicateBiomarkers(biomarkers: Biomarker[]): Biomarker[] {
    const map = new Map<string, Biomarker>();
    for (const bm of biomarkers) {
      map.set(bm.name, bm); // later values overwrite earlier ones
    }
    return Array.from(map.values());
  },

  _calculateRiskScores(
    biomarkers: Biomarker[]
  ): { category: string; score: number; label: string }[] {
    const categories = [...new Set(biomarkers.map((b) => b.category))];
    return categories.map((cat) => {
      const catBiomarkers = biomarkers.filter((b) => b.category === cat);
      const normalCount = catBiomarkers.filter((b) => b.status === 'normal').length;
      const total = catBiomarkers.length;
      const score = total > 0 ? Math.round((normalCount / total) * 100) : 50;
      const label =
        score >= 80 ? '优良' : score >= 60 ? '正常' : score >= 40 ? '需关注' : '异常';
      return { category: cat, score, label };
    });
  },

  _computeOverallScore(
    biomarkers: Biomarker[],
    riskScores: { category: string; score: number }[]
  ): number {
    if (biomarkers.length === 0) return 75; // default when no data

    // Weighted average: risk scores contribute 60%, biomarker status 40%
    const avgRisk =
      riskScores.reduce((sum, r) => sum + r.score, 0) / Math.max(riskScores.length, 1);

    const normalRatio =
      biomarkers.filter((b) => b.status === 'normal').length / biomarkers.length;
    const biomarkerScore = normalRatio * 100;

    return Math.round(avgRisk * 0.6 + biomarkerScore * 0.4);
  },

  _generateInsights(
    biomarkers: Biomarker[],
    riskScores: { category: string; score: number; label: string }[],
    records: DecryptedVaultRecord[]
  ): HealthInsight[] {
    const insights: HealthInsight[] = [];

    // Cardiovascular insights
    const heartRate = biomarkers.find((b) => b.name === '静息心率');
    const hrv = biomarkers.find((b) => b.name === 'HRV (心率变异性)');
    const ejectionFraction = biomarkers.find((b) => b.name === '左室射血分数');

    if (heartRate && hrv && ejectionFraction) {
      const allNormal =
        heartRate.status === 'normal' &&
        hrv.status === 'normal' &&
        ejectionFraction.status === 'normal';
      insights.push({
        title: '心血管系统评估',
        description: allNormal
          ? `心血管系统功能优良。静息心率 ${heartRate.value}bpm，HRV ${hrv.value}ms，射血分数 ${ejectionFraction.value}%，均处于理想范围。建议维持当前运动方案。`
          : `心血管指标需要关注。请与主治医师讨论可能的干预方案。`,
        severity: allNormal ? 'positive' : 'warning',
        confidence: 94,
        relatedBiomarkers: ['静息心率', 'HRV', '左室射血分数'],
      });
    }

    // Cognitive insights
    const workingMemory = biomarkers.find((b) => b.name === '工作记忆');
    const processingSpeed = biomarkers.find((b) => b.name === '处理速度');
    if (workingMemory && processingSpeed) {
      const avgCognitive = (workingMemory.value + processingSpeed.value) / 2;
      insights.push({
        title: '认知功能评估',
        description:
          avgCognitive >= 75
            ? `认知功能表现优秀。工作记忆 P${workingMemory.value}，处理速度 P${processingSpeed.value}，均显著高于同龄平均水平。`
            : `认知功能处于正常范围，建议增加脑力训练频率。`,
        severity: avgCognitive >= 75 ? 'positive' : 'info',
        confidence: 89,
        relatedBiomarkers: ['工作记忆', '处理速度', '注意力持续'],
      });
    }

    // Genomic stability insights
    const telomere = biomarkers.find((b) => b.name === '端粒长度');
    const dunedin = biomarkers.find((b) => b.name === 'DunedinPACE');
    const bioAge = biomarkers.find((b) => b.name === '生物年龄差');
    if (telomere || dunedin || bioAge) {
      const agingPositive =
        (telomere?.status === 'normal') &&
        (dunedin ? dunedin.value < 1.0 : true) &&
        (bioAge ? bioAge.value < 0 : true);
      insights.push({
        title: '衰老与基因组稳定性',
        description: agingPositive
          ? `生物学年龄低于实际年龄${bioAge ? ` ${Math.abs(bioAge.value)} 年` : ''}，端粒长度${telomere ? ` ${telomere.value}kb` : ''}处于良好水平。衰老速度低于平均，基因组状态稳定。`
          : `部分衰老指标需要关注，建议优化生活方式和营养补充。`,
        severity: agingPositive ? 'positive' : 'warning',
        confidence: 91,
        relatedBiomarkers: ['端粒长度', 'DunedinPACE', '生物年龄差'],
      });
    }

    // Risk assessment insights
    const cvRisk = biomarkers.find((b) => b.name === '10年心血管风险');
    if (cvRisk) {
      insights.push({
        title: '10年心血管事件风险',
        description:
          cvRisk.value < 5
            ? `AI 评估 10 年心血管事件风险为 ${cvRisk.value}%，属于极低风险。继续保持当前健康生活方式。`
            : `10 年心血管事件风险 ${cvRisk.value}%，建议加强心血管保护措施。`,
        severity: cvRisk.value < 5 ? 'positive' : cvRisk.value < 10 ? 'warning' : 'critical',
        confidence: 97,
        relatedBiomarkers: ['10年心血管风险', '房颤风险'],
      });
    }

    // General insight based on record count
    if (records.length >= 3) {
      insights.push({
        title: '数据覆盖率评估',
        description: `已分析 ${records.length} 条加密医疗记录，数据覆盖心血管、神经、基因组等 ${new Set(biomarkers.map(b => b.category)).size} 个维度。数据量充足，分析置信度高。`,
        severity: 'info',
        confidence: 95,
        relatedBiomarkers: [],
      });
    }

    return insights;
  },

  _analyzeTrends(records: DecryptedVaultRecord[]): TrendPoint[] {
    // Create trend points based on record dates
    const sorted = [...records].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    return sorted.map((record, index) => {
      // Extract a simple health score from each record's content
      const biomarkers = this._extractBiomarkers(record.content || '');
      const normalRatio =
        biomarkers.length > 0
          ? biomarkers.filter((b) => b.status === 'normal').length / biomarkers.length
          : 0.75;
      const score = Math.round(60 + normalRatio * 40 + Math.sin(index * 0.5) * 3);

      return {
        date: record.date,
        score: Math.min(100, Math.max(0, score)),
        label: record.title,
      };
    });
  },

  _determineTrend(
    trendData: TrendPoint[]
  ): 'improving' | 'stable' | 'declining' {
    if (trendData.length < 2) return 'stable';

    const first = trendData.slice(0, Math.ceil(trendData.length / 2));
    const second = trendData.slice(Math.ceil(trendData.length / 2));

    const avgFirst = first.reduce((s, t) => s + t.score, 0) / first.length;
    const avgSecond = second.reduce((s, t) => s + t.score, 0) / second.length;

    const diff = avgSecond - avgFirst;
    if (diff > 3) return 'improving';
    if (diff < -3) return 'declining';
    return 'stable';
  },

  _generateRecommendation(
    score: number,
    biomarkers: Biomarker[],
    insights: HealthInsight[]
  ): string {
    const warnings = insights.filter((i) => i.severity === 'warning' || i.severity === 'critical');
    const positives = insights.filter((i) => i.severity === 'positive');

    if (score >= 85 && warnings.length === 0) {
      return `综合健康评分 ${score}/100，各项指标均在理想范围内。建议保持当前的运动与饮食方案，每 6 个月进行一次复查。可适当增加抗阻训练频率以进一步优化心血管指标。`;
    }

    if (score >= 70) {
      const focusAreas = warnings.map((w) => w.title).join('、') || '整体健康维护';
      return `健康评分 ${score}/100，整体状态良好。重点关注：${focusAreas}。建议根据 AI 洞察中的具体建议进行针对性调整，并在 3 个月后复查相关指标。`;
    }

    return `健康评分 ${score}/100，部分指标需要关注。建议尽快预约主治医师进行详细评估，并根据专业医疗建议制定改善方案。`;
  },

  _generateTags(
    score: number,
    trend: string,
    insights: HealthInsight[]
  ): string[] {
    const tags: string[] = [];

    if (score >= 85) tags.push('优秀');
    else if (score >= 70) tags.push('良好');
    else tags.push('需关注');

    if (trend === 'improving') tags.push('趋势向好');
    else if (trend === 'stable') tags.push('状态稳定');
    else tags.push('趋势下降');

    const hasWarnings = insights.some(
      (i) => i.severity === 'warning' || i.severity === 'critical'
    );
    if (!hasWarnings) tags.push('无异常警告');

    return tags;
  },
};
