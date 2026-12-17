package com.company.dooraccess.dto;

/** Counts behind the All / Allowed / Not allowed tabs, for the current search and department. */
public record EmployeeCounts(long all, long allowed, long notAllowed) {}
