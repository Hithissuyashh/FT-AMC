#include <stdio.h>
#include <string.h>

#include "state/checkpoint.h"

/* Simple file-based checkpoint (robust & portable) */
#define CHECKPOINT_FILE "telemetry.chk"

void checkpoint_init(void)
{
    /* Nothing required yet */
}

void checkpoint_save(const telemetry_state_t *state)
{
    FILE *fp = fopen(CHECKPOINT_FILE, "wb");
    if (!fp)
        return;

    fwrite(state, sizeof(telemetry_state_t), 1, fp);
    fclose(fp);
}

int checkpoint_load(telemetry_state_t *state)
{
    FILE *fp = fopen(CHECKPOINT_FILE, "rb");
    if (!fp)
        return 0;

    size_t read = fread(state, sizeof(telemetry_state_t), 1, fp);
    fclose(fp);

    return (read == 1);
}
