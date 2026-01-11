#ifndef HEALTH_MONITOR_H
#define HEALTH_MONITOR_H

#include "scheduler/scheduler.h"

void health_monitor_init(void);
void health_monitor_check(void);
void health_monitor_update_heartbeat(mission_task_t *task);

#endif
