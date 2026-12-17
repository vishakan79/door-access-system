package com.company.dooraccess.mapper;

import com.company.dooraccess.dto.AccessLogResponse;
import com.company.dooraccess.entity.AccessLog;
import org.springframework.stereotype.Component;

/** Entity to API shape for access history rows. */
@Component
public class AccessLogMapper {
    /** Access log row to API response. */
    public AccessLogResponse toResponse(AccessLog l) {
        return new AccessLogResponse(l.getId(), l.getEmployeeRef(), l.getEmployeeName(), l.getEmployeeCode(), l.getRfid(),
            l.getDeviceId(), l.getDeviceName(), l.getResult(), l.getReason(), l.getOccurredAt());
    }
}
