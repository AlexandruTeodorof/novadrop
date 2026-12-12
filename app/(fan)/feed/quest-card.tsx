"use client";

import { useState, useEffect, useTransition } from "react";
import { Check, X, MapPin } from "lucide-react";
import { answerQuestStop } from "@/lib/server/actions";
import type { Quest, QuestStop } from "@/lib/contract";

function useCountdown(expiresAt: string) {
  const [timeLeft, setTimeLeft] = useState("");
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    function tick() {
      const ms = new Date(expiresAt).getTime() - Date.now();
      if (ms <= 0) {
        setTimeLeft("Expired");
        setExpired(true);
        return;
      }
      const min = Math.floor(ms / 60000);
      const sec = Math.floor((ms % 60000) / 1000);
      setTimeLeft(`${min}:${sec.toString().padStart(2, "0")}`);
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  return { timeLeft, expired };
}

export function QuestCard({
  quest,
  onQuestUpdate,
}: {
  quest: Quest;
  onQuestUpdate: () => void;
}) {
  const { timeLeft, expired } = useCountdown(quest.expiresAt);
  const [isPending, startTransition] = useTransition();
  const [lastResult, setLastResult] = useState<{
    stopOrder: number;
    correct: boolean;
  } | null>(null);
  const [completed, setCompleted] = useState(false);
  const [failed, setFailed] = useState(false);

  const currentStop = quest.stops.find((s) => s.answeredAt === null);
  const answeredCount = quest.stops.filter((s) => s.answeredAt !== null).length;
  const allCorrect = quest.stops.every(
    (s) => s.answeredAt !== null && s.isCorrect === true,
  );

  useEffect(() => {
    if (quest.status === "completed" || allCorrect) {
      setCompleted(true);
    }
  }, [quest.status, allCorrect]);

  function handleAnswer(stop: QuestStop, answerIndex: number) {
    setLastResult(null);
    startTransition(async () => {
      const result = await answerQuestStop(quest.id, stop.stopOrder, answerIndex);
      if (result.ok) {
        setLastResult({
          stopOrder: stop.stopOrder,
          correct: result.data.correct,
        });
        if (!result.data.correct) {
          setFailed(true);
        }
        if (result.data.questCompleted) {
          setCompleted(true);
        }
        setTimeout(() => onQuestUpdate(), 800);
      }
    });
  }

  if (completed && !failed) {
    return (
      <div className="nd-card border-nd-gold p-5 text-center animate-fade-in">
        <div className="text-4xl mb-2">🏆</div>
        <p className="nd-h2 text-nd-gold mb-1">Quest Complete!</p>
        <p className="nd-numeric text-3xl text-nd-gold">+{quest.points} pts</p>
        <p className="nd-small mt-2">All 3 stops answered correctly</p>
      </div>
    );
  }

  if (failed) {
    return (
      <div className="nd-card border-nd-danger/30 p-5 text-center animate-fade-in">
        <div className="text-3xl mb-2">❌</div>
        <p className="nd-h2 text-nd-danger mb-1">Quest Failed</p>
        <p className="nd-small">Wrong answer — better luck next time</p>
      </div>
    );
  }

  if (expired) {
    return (
      <div className="nd-card border-nd-asteroid p-5 text-center animate-fade-in">
        <div className="text-3xl mb-2">⏰</div>
        <p className="nd-h2 text-white/50 mb-1">Quest Expired</p>
        <p className="nd-small">Time ran out</p>
      </div>
    );
  }

  return (
    <div className="nd-card border-nd-purple/40 overflow-visible animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between p-4 pb-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-nd-purple" />
          <span className="nd-label text-nd-purple">Novadrop Quest</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="nd-label text-nd-gold">+{quest.points} pts</span>
          <span className="nd-numeric text-sm text-white/70">{timeLeft}</span>
        </div>
      </div>

      {/* Stops stepper */}
      <div className="px-4 pb-4 space-y-3">
        {quest.stops
          .sort((a, b) => a.stopOrder - b.stopOrder)
          .map((stop) => {
            const isAnswered = stop.answeredAt !== null;
            const isCurrent = !isAnswered && currentStop?.id === stop.id;
            const isFuture = !isAnswered && !isCurrent;
            const justAnswered = lastResult?.stopOrder === stop.stopOrder;

            return (
              <div key={stop.id}>
                {/* Stop row */}
                <div className="flex items-start gap-3">
                  {/* Status indicator */}
                  <div className="flex flex-col items-center pt-0.5">
                    {isAnswered && stop.isCorrect ? (
                      <div
                        className={`w-7 h-7 rounded-full bg-nd-success/20 flex items-center justify-center ${
                          justAnswered ? "animate-fade-in" : ""
                        }`}
                      >
                        <Check className="w-4 h-4 text-nd-success" />
                      </div>
                    ) : isAnswered && !stop.isCorrect ? (
                      <div
                        className={`w-7 h-7 rounded-full bg-nd-danger/20 flex items-center justify-center ${
                          justAnswered ? "animate-fade-in" : ""
                        }`}
                      >
                        <X className="w-4 h-4 text-nd-danger" />
                      </div>
                    ) : isCurrent ? (
                      <div className="w-7 h-7 rounded-full bg-nd-purple/20 flex items-center justify-center animate-pulse">
                        <div className="w-3 h-3 rounded-full bg-nd-purple" />
                      </div>
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-nd-meteor flex items-center justify-center">
                        <span className="text-xs font-bold text-white/30">
                          {stop.stopOrder}
                        </span>
                      </div>
                    )}
                    {/* Connector line */}
                    {stop.stopOrder < quest.stops.length && (
                      <div
                        className={`w-0.5 h-3 mt-1 rounded-full ${
                          isAnswered && stop.isCorrect
                            ? "bg-nd-success/30"
                            : isCurrent
                              ? "bg-nd-purple/30"
                              : "bg-nd-meteor"
                        }`}
                      />
                    )}
                  </div>

                  {/* Stop content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          isAnswered
                            ? "text-white/50"
                            : isCurrent
                              ? "text-white"
                              : "text-white/30"
                        }`}
                      >
                        Stop {stop.stopOrder}
                      </span>
                      <span className="nd-small text-xs">{stop.zone}</span>
                    </div>

                    {/* Current stop: show question */}
                    {isCurrent && (
                      <div className="mt-2 space-y-2 animate-fade-in">
                        <p className="nd-body text-sm">{stop.question}</p>
                        <div className="flex flex-col gap-1.5">
                          {stop.options.map((option, idx) => (
                            <button
                              key={idx}
                              disabled={isPending}
                              onClick={() => handleAnswer(stop, idx)}
                              className="nd-chip justify-start text-left px-3 h-auto py-2.5 text-sm bg-nd-eclipse border border-nd-meteor hover:border-nd-purple/50 hover:bg-nd-purple/10 transition-colors disabled:opacity-50"
                            >
                              <span className="text-nd-purple font-bold mr-2 shrink-0">
                                {String.fromCharCode(65 + idx)}.
                              </span>
                              {option}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Answered: show result */}
                    {isAnswered && stop.fanAnswer !== null && (
                      <p className="nd-small text-xs mt-0.5">
                        {stop.isCorrect ? (
                          <span className="text-nd-success">Correct</span>
                        ) : (
                          <span className="text-nd-danger">Wrong</span>
                        )}
                      </p>
                    )}

                    {/* Future: locked */}
                    {isFuture && (
                      <p className="nd-small text-xs text-white/20 mt-0.5">
                        Locked
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      {/* Progress footer */}
      <div className="border-t border-nd-meteor px-4 py-3 flex items-center justify-between">
        <span className="nd-small text-xs">
          {answeredCount}/3 stops
        </span>
        <div className="flex gap-1.5">
          {quest.stops
            .sort((a, b) => a.stopOrder - b.stopOrder)
            .map((s) => (
              <div
                key={s.id}
                className={`w-2 h-2 rounded-full ${
                  s.answeredAt && s.isCorrect
                    ? "bg-nd-success"
                    : s.answeredAt && !s.isCorrect
                      ? "bg-nd-danger"
                      : currentStop?.id === s.id
                        ? "bg-nd-purple animate-pulse"
                        : "bg-nd-meteor"
                }`}
              />
            ))}
        </div>
      </div>
    </div>
  );
}
