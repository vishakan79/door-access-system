package com.company.dooraccess.dto;

/**
 * Live duplicate check used while typing in the form.
 * An owner field holds the name of the employee who already has that value, or null when it is free.
 */
public record AvailabilityResponse(boolean employeeIdAvailable, String employeeIdOwner,
                                   boolean rfidAvailable, String rfidOwner) {}
