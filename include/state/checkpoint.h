#ifndef CHECKPOINT_H
#define CHECKPOINT_H

#include "state/telemetry_state.h"

/* Checkpoint interface */
void checkpoint_init(void);
void checkpoint_save(const telemetry_state_t *state);
int  checkpoint_load(telemetry_state_t *state);

#endif
