#ifndef RECOVERY_MANAGER_H
#define RECOVERY_MANAGER_H

#include "scheduler/scheduler.h"

void recovery_manager_init(void);
void recovery_manager_attempt(mission_task_t *task);

#endif
