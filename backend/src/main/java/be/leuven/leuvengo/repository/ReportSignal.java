package be.leuven.leuvengo.repository;

import java.time.Instant;

/** The parts of a report the statistics need, without loading the whole entity. */
public record ReportSignal(Instant reportedAt, int cleanlinessScore, String signalTags) {}
