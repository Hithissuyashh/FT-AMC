#ifndef WATCHDOG_H
#define WATCHDOG_H

#include <stdint.h>

extern volatile uint64_t watchdog_kick_counter;
extern volatile uint64_t watchdog_last_kick_time_ms;

void watchdog_init(void);
void watchdog_kick(void);

#endif
