#include <time.h>
#include "monitor/watchdog.h"

volatile uint64_t watchdog_kick_counter = 0;
volatile uint64_t watchdog_last_kick_time_ms = 0;

static uint64_t get_time_ms(void)
{
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (uint64_t)(ts.tv_sec * 1000 +
                      ts.tv_nsec / 1000000);
}

void watchdog_init(void)
{
    watchdog_kick_counter = 0;
    watchdog_last_kick_time_ms = get_time_ms();
}

void watchdog_kick(void)
{
    watchdog_kick_counter++;
    watchdog_last_kick_time_ms = get_time_ms();
}
