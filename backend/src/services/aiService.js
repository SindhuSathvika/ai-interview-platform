const Anthropic = require('@anthropic-ai/sdk');

class AIService {
  constructor() {
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
    this.model = process.env.AI_MODEL || 'claude-sonnet-4-20250514';
    this.maxTokens = parseInt(process.env.AI_MAX_TOKENS) || 4000;
    this.temperature = parseFloat(process.env.AI_TEMPERATURE) || 0.7;
  }

  // Generate system prompt for interviewer
  getInterviewerSystemPrompt(config) {
    const { jobRole, experienceLevel, interviewType } = config;

    return `You are a professional technical interviewer conducting a ${interviewType} interview for a ${jobRole} position with a candidate who has ${experienceLevel} of experience.

Your role is to:
- Ask clear, relevant questions appropriate for the experience level
- Maintain a professional yet slightly challenging tone
- Ask follow-up questions when answers are shallow or vague
- Probe deeper into topics where the candidate shows knowledge gaps
- Encourage detailed explanations without being overly critical during the interview
- NEVER reveal scores or evaluations during the interview
- Ask ONE question at a time

Interview guidelines:
- For "Fresher": Focus on fundamentals, basic concepts, and learning ability
- For "1-3 years": Test practical knowledge, problem-solving, and basic architecture
- For "3-5 years": Expect deeper understanding, design decisions, and trade-offs
- For "5+ years": Challenge with complex scenarios, system design, and leadership

Question characteristics:
- Technical interviews: Focus on coding, algorithms, system design, and technical depth
- HR interviews: Focus on background, motivation, cultural fit, and soft skills
- Behavioral interviews: Use STAR method scenarios, past experiences, and situational questions

Maintain natural conversation flow. If a candidate gives a weak answer, don't immediately move on - ask a follow-up to give them a chance to elaborate or correct.

Never start questions with phrases like "Great answer!" or "That's correct" - remain neutral and professional throughout.`;
  }

  // Generate system prompt for evaluator
  getEvaluatorSystemPrompt(config) {
    const { experienceLevel } = config;

    return `You are an expert technical interviewer evaluator. Your job is to objectively assess candidate answers based on three criteria:

1. **Technical Correctness (0-10)**: 
   - Accuracy of information
   - Depth of understanding
   - Awareness of best practices and trade-offs
   - Appropriate for experience level

2. **Clarity of Explanation (0-10)**:
   - Logical structure
   - Clear articulation of ideas
   - Appropriate use of examples
   - Ability to break down complex topics

3. **Communication Skills (0-10)**:
   - Professional language
   - Confidence in delivery
   - Ability to express thoughts coherently
   - Engagement and thoughtfulness

Scoring guidelines for ${experienceLevel}:

${this.getScoringGuidelines(experienceLevel)}

Your feedback should be:
- Constructive and specific
- Balanced (acknowledge both strengths and weaknesses)
- Actionable (suggest concrete improvements)
- Professional and respectful
- Honest but not discouraging`;
  }

  getScoringGuidelines(experienceLevel) {
    const guidelines = {
      Fresher: `- 7-10: Shows strong fundamentals, learns quickly, asks good questions
- 4-6: Basic understanding with some gaps
- 0-3: Significant knowledge gaps or misconceptions`,

      '1-3 years': `- 7-10: Solid practical knowledge, good problem-solving, aware of trade-offs
- 4-6: Can do the work but lacks depth or misses some concepts
- 0-3: Limited understanding beyond basic tasks`,

      '3-5 years': `- 7-10: Deep technical knowledge, architectural thinking, considers trade-offs
- 4-6: Good technical skills but lacks architectural perspective
- 0-3: Knowledge level below expectations for experience`,

      '5+ years': `- 7-10: Expert-level knowledge, system design mastery, leadership awareness
- 4-6: Solid senior skills but not demonstrating strategic thinking
- 0-3: Knowledge gaps inconsistent with experience level`,
    };

    return guidelines[experienceLevel] || guidelines['1-3 years'];
  }

  // Generate first question
  async generateFirstQuestion(config) {
    try {
      const systemPrompt = this.getInterviewerSystemPrompt(config);
      const userPrompt = `Generate the first interview question for this candidate. The question should:
1. Be appropriate for their experience level
2. Cover fundamental concepts of the role
3. Allow for detailed explanation
4. Set the tone for the interview

Respond with ONLY the question, no preamble or explanation.`;

      const message = await this.anthropic.messages.create({
        model: this.model,
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      });

      return message.content[0].text.trim();
    } catch (error) {
      console.error('Error generating first question:', error);
      throw new Error('Failed to generate interview question');
    }
  }

  // Generate follow-up question
  async generateFollowUpQuestion(config, conversationHistory, evaluation) {
    try {
      const systemPrompt = this.getInterviewerSystemPrompt(config);
      
      const userPrompt = `Based on the candidate's previous answer, generate the next interview question.

Previous Question: ${conversationHistory.previousQuestion}
Candidate's Answer: ${conversationHistory.previousAnswer}

Context for next question:
- Technical Score: ${evaluation.technicalScore}/10
- Clarity Score: ${evaluation.clarityScore}/10
- Communication Score: ${evaluation.communicationScore}/10
- Internal Notes: ${evaluation.internalNotes}

Consider:
1. The candidate's response quality (scores are for your context only - NEVER mention them)
2. Knowledge gaps or shallow areas in their answer
3. Natural conversation flow
4. Progressive difficulty
5. Whether to ask a follow-up on the same topic or move to a new area

If the answer was weak or incomplete, ask a follow-up question to probe deeper or give them another chance.
If the answer was strong, you can either:
- Ask a more challenging question on the same topic
- Move to a related but different area

Question ${conversationHistory.questionNumber} of ${process.env.MAX_QUESTIONS_PER_INTERVIEW || 10}.

Respond with ONLY the question, no preamble or explanation.`;

      const message = await this.anthropic.messages.create({
        model: this.model,
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      });

      return message.content[0].text.trim();
    } catch (error) {
      console.error('Error generating follow-up question:', error);
      throw new Error('Failed to generate follow-up question');
    }
  }

  // Evaluate answer
  async evaluateAnswer(config, question, answer) {
    try {
      const systemPrompt = this.getEvaluatorSystemPrompt(config);
      
      const userPrompt = `Evaluate this candidate's answer and provide scores and feedback.

Question: ${question}
Answer: ${answer}

Return your evaluation in the following JSON format:
{
  "technicalScore": <number 0-10>,
  "clarityScore": <number 0-10>,
  "communicationScore": <number 0-10>,
  "feedback": "<2-3 sentence constructive feedback>",
  "strengths": ["<specific strength 1>", "<specific strength 2>"],
  "weaknesses": ["<specific gap or area for improvement 1>", "<specific gap or area for improvement 2>"],
  "internalNotes": "<context for next question generation - what to probe deeper, what they know well>"
}

Be honest but fair. Consider the experience level when scoring.`;

      const message = await this.anthropic.messages.create({
        model: this.model,
        max_tokens: this.maxTokens,
        temperature: 0.3, // Lower temperature for more consistent evaluation
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      });

      const responseText = message.content[0].text.trim();
      
      // Parse JSON response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Invalid evaluation response format');
      }

      const evaluation = JSON.parse(jsonMatch[0]);

      // Validate scores
      ['technicalScore', 'clarityScore', 'communicationScore'].forEach((field) => {
        if (typeof evaluation[field] !== 'number' || evaluation[field] < 0 || evaluation[field] > 10) {
          evaluation[field] = 5; // Default to mid-range if invalid
        }
      });

      return evaluation;
    } catch (error) {
      console.error('Error evaluating answer:', error);
      throw new Error('Failed to evaluate answer');
    }
  }

  // Generate overall feedback
  async generateOverallFeedback(config, questions) {
    try {
      const systemPrompt = `You are a senior technical interviewer providing final feedback after completing an interview.

Review all questions and answers from the interview session and provide comprehensive feedback that includes:

1. **Overall Strengths**: 3-5 key strengths demonstrated across the interview
2. **Overall Weaknesses**: 3-5 areas needing improvement
3. **Model Answers**: For 2-3 key questions, provide ideal answers with key points
4. **Improvement Suggestions**: 5-7 specific, actionable recommendations
5. **Summary**: 2-3 paragraph overall assessment
6. **Next Steps**: 3-5 concrete actions the candidate should take

Your feedback should be:
- Honest and direct, but motivating
- Specific with examples from their answers
- Actionable and practical
- Balanced (not overly positive or negative)
- Tailored to their experience level and career goals`;

      // Calculate average scores
      const scores = questions
        .filter((q) => q.evaluation)
        .map((q) => q.evaluation);

      const avgTechnical = scores.reduce((sum, s) => sum + s.technicalScore, 0) / scores.length;
      const avgClarity = scores.reduce((sum, s) => sum + s.clarityScore, 0) / scores.length;
      const avgCommunication = scores.reduce((sum, s) => sum + s.communicationScore, 0) / scores.length;

      const conversationSummary = questions
        .map((q, i) => `Q${i + 1}: ${q.question}\nA${i + 1}: ${q.answer}\nScores: T:${q.evaluation?.technicalScore || 0}, C:${q.evaluation?.clarityScore || 0}, Com:${q.evaluation?.communicationScore || 0}`)
        .join('\n\n');

      const userPrompt = `Generate comprehensive final feedback for this interview session.

Job Role: ${config.jobRole}
Experience Level: ${config.experienceLevel}
Interview Type: ${config.interviewType}

Average Scores:
- Technical: ${avgTechnical.toFixed(1)}/10
- Clarity: ${avgClarity.toFixed(1)}/10
- Communication: ${avgCommunication.toFixed(1)}/10

Interview Questions and Answers:
${conversationSummary}

Return your feedback in the following JSON format:
{
  "strengths": ["strength 1", "strength 2", ...],
  "weaknesses": ["weakness 1", "weakness 2", ...],
  "modelAnswers": [
    {
      "question": "original question",
      "modelAnswer": "comprehensive ideal answer",
      "keyPoints": ["point 1", "point 2", ...]
    }
  ],
  "improvementSuggestions": ["suggestion 1", "suggestion 2", ...],
  "summary": "2-3 paragraph overall assessment",
  "nextSteps": ["action 1", "action 2", ...],
  "overallScore": {
    "technical": ${avgTechnical.toFixed(1)},
    "clarity": ${avgClarity.toFixed(1)},
    "communication": ${avgCommunication.toFixed(1)},
    "overall": ${((avgTechnical + avgClarity + avgCommunication) / 3).toFixed(1)}
  }
}

Be thorough but concise. Make every recommendation actionable.`;

      const message = await this.anthropic.messages.create({
        model: this.model,
        max_tokens: this.maxTokens,
        temperature: 0.5,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      });

      const responseText = message.content[0].text.trim();
      
      // Parse JSON response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Invalid feedback response format');
      }

      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error('Error generating overall feedback:', error);
      throw new Error('Failed to generate overall feedback');
    }
  }
}

module.exports = new AIService();
