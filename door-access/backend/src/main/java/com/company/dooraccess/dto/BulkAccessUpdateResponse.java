package com.company.dooraccess.dto;

import com.company.dooraccess.entity.AccessStatus;

/** How many employees a bulk change updated. */
public record BulkAccessUpdateResponse(int updated, AccessStatus status) {}
