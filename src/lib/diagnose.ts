import { checkAnswer, difficultyRank } from './answers';
import type { Dependency, DiagnoseResult, Question, Topic } from '../types';

export interface DiagnoseSession {
  target: Topic;
  current: Topic;
  asked: Set<string>;
  path: DiagnoseResult['path'];
  wrongQuestionIds: string[];
  weakPoints: DiagnoseResult['weakPoints'];
  sameTopicFails: number;
  done: boolean;
  lastQuestion: Question | null;
  pendingSelf: boolean;
}

function questionsFor(topicId: string, all: Question[]): Question[] {
  return all
    .filter((q) => q.topicId === topicId)
    .sort((a, b) => difficultyRank(a.difficulty) - difficultyRank(b.difficulty));
}

function hardPrereqs(topicId: string, deps: Dependency[]): string[] {
  return deps.filter((d) => d.topicId === topicId).map((d) => d.prerequisiteId);
}

export function pickQuestion(
  topic: Topic,
  allQuestions: Question[],
  asked: Set<string>,
  preferEasier: boolean,
): Question | null {
  const pool = questionsFor(topic.id, allQuestions).filter((q) => !asked.has(q.id));
  if (!pool.length) {
    const reused = questionsFor(topic.id, allQuestions);
    return reused[0] || null;
  }
  if (preferEasier) {
    return pool.find((q) => q.difficulty === 'basic') || pool[0];
  }
  return pool.find((q) => q.difficulty === 'basic') || pool[0];
}

export function startDiagnose(target: Topic, questions: Question[]): DiagnoseSession {
  const q = pickQuestion(target, questions, new Set(), false);
  return {
    target,
    current: target,
    asked: new Set(q ? [q.id] : []),
    path: [],
    wrongQuestionIds: [],
    weakPoints: [],
    sameTopicFails: 0,
    done: !q,
    lastQuestion: q,
    pendingSelf: false,
  };
}

export function submitDiagnoseAnswer(
  session: DiagnoseSession,
  userInput: string,
  topicsById: Map<string, Topic>,
  deps: Dependency[],
  questions: Question[],
  selfPass?: boolean,
): DiagnoseSession {
  if (!session.lastQuestion || session.done) return session;

  const q = session.lastQuestion;
  const judged = session.pendingSelf
    ? selfPass === true
    : checkAnswer(q, userInput);

  if (judged === 'self' && !session.pendingSelf) {
    return { ...session, pendingSelf: true };
  }

  const pass = judged === true;
  const nextAsked = new Set(session.asked);
  const nextWrong = [...session.wrongQuestionIds];
  const nextPath = [...session.path];
  const nextWeak = [...session.weakPoints];
  let sameTopicFails = session.sameTopicFails;
  let current = session.current;

  if (!pass) {
    nextWrong.push(q.id);
    sameTopicFails += 1;

    if (sameTopicFails === 1) {
      // 同点换更简单题
      const easier = pickQuestion(current, questions, nextAsked, true);
      if (easier && easier.id !== q.id) {
        nextAsked.add(easier.id);
        return {
          ...session,
          asked: nextAsked,
          wrongQuestionIds: nextWrong,
          sameTopicFails,
          lastQuestion: easier,
          pendingSelf: false,
        };
      }
    }

    // 回退先修
    const prereqs = hardPrereqs(current.id, deps)
      .map((id) => topicsById.get(id))
      .filter((t): t is Topic => Boolean(t))
      .sort((a, b) => a.grade - b.grade);

    nextPath.push({
      topicId: current.id,
      name: current.name,
      grade: current.grade,
      outcome: 'fail',
    });

    if (!prereqs.length) {
      nextWeak.push({
        topicId: current.id,
        name: current.name,
        grade: current.grade,
        subject: current.subject,
        reason: '答错且没有更早的先修点，这里就是薄弱根因',
      });
      nextPath.push({
        topicId: current.id,
        name: current.name,
        grade: current.grade,
        outcome: 'root',
      });
      return {
        ...session,
        asked: nextAsked,
        wrongQuestionIds: nextWrong,
        path: nextPath,
        weakPoints: nextWeak,
        sameTopicFails,
        done: true,
        lastQuestion: null,
        pendingSelf: false,
      };
    }

    current = prereqs[0];
    sameTopicFails = 0;
    const nextQ = pickQuestion(current, questions, nextAsked, false);
    if (!nextQ) {
      nextWeak.push({
        topicId: current.id,
        name: current.name,
        grade: current.grade,
        subject: current.subject,
        reason: '回溯到此点但暂无题目，按根因处理',
      });
      return {
        ...session,
        current,
        asked: nextAsked,
        wrongQuestionIds: nextWrong,
        path: nextPath,
        weakPoints: nextWeak,
        sameTopicFails,
        done: true,
        lastQuestion: null,
        pendingSelf: false,
      };
    }
    nextAsked.add(nextQ.id);
    return {
      ...session,
      current,
      asked: nextAsked,
      wrongQuestionIds: nextWrong,
      path: nextPath,
      weakPoints: nextWeak,
      sameTopicFails,
      lastQuestion: nextQ,
      pendingSelf: false,
    };
  }

  // 答对
  nextPath.push({
    topicId: current.id,
    name: current.name,
    grade: current.grade,
    outcome: 'pass',
  });

  if (current.id === session.target.id) {
    return {
      ...session,
      asked: nextAsked,
      path: nextPath,
      wrongQuestionIds: nextWrong,
      done: true,
      lastQuestion: null,
      pendingSelf: false,
      sameTopicFails: 0,
    };
  }

  // 从先修回到目标：继续测当前点的父级路径上尚未确认的点，简化为回到 target
  current = session.target;
  sameTopicFails = 0;
  const nextQ = pickQuestion(current, questions, nextAsked, false);
  if (!nextQ) {
    return {
      ...session,
      current,
      asked: nextAsked,
      path: nextPath,
      wrongQuestionIds: nextWrong,
      done: true,
      lastQuestion: null,
      pendingSelf: false,
      sameTopicFails: 0,
    };
  }
  nextAsked.add(nextQ.id);
  return {
    ...session,
    current,
    asked: nextAsked,
    path: nextPath,
    wrongQuestionIds: nextWrong,
    lastQuestion: nextQ,
    pendingSelf: false,
    sameTopicFails: 0,
  };
}

export function finalizeResult(session: DiagnoseSession): DiagnoseResult {
  const weak = [...session.weakPoints].sort((a, b) => a.grade - b.grade);
  return {
    targetId: session.target.id,
    targetName: session.target.name,
    finishedAt: new Date().toISOString(),
    weakPoints: weak,
    path: session.path,
    wrongQuestionIds: session.wrongQuestionIds,
  };
}
