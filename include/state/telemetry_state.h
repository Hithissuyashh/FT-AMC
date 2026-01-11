#ifndef TELEMETRY_STATE_H
#define TELEMETRY_STATE_H

#include "common/types.h"

/*
 * Persistent Telemetry Task State
 */
typedef struct {
    uint32_t run_count;
    time_ms_t last_execution_time;
    uint8_t fault_injected;   /* one-shot fault latch */
} telemetry_state_t;

#endif
