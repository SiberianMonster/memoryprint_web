<script setup lang="ts">

interface Props {
  id?: string
  value: number
  name?: string
  min?: number
  max?: number
}

withDefaults(defineProps<Props>(), {
  id: '',
  value: 0,
  name: '',
  min: 0,
  max: 100,
})
const emit = defineEmits<{
  (e: 'input', value: number): void
  (e: 'change', value: number): void
}>()

const input = (event: Event) => {
  emit('input', parseInt((<HTMLInputElement>event.target).value))
}
const change = (event: Event) => {
  emit('change', parseInt((<HTMLInputElement>event.target).value))
}

</script>

<template>
  <form
    onsubmit="return false"
    oninput="level.value = flevel.valueAsNumber"
  >
    <input
      name="flevel"
      :id="id"
      type="range"
      :min="min"
      :max="max"
      :value="value"
      step="1"
      @change="change"
      @input="input"
    >
    <label
      :for="id"
      class="flex p-md mt-4"
    >
      {{ name }}
      <output
        name="level"
        class="ml-auto"
      >
        {{ value }}
      </output>
    </label>
  </form>
</template>

<style scoped lang="scss">
/********** Range Input Styles **********/
/*Range Reset*/
input[type="range"] {
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  cursor: pointer;
  width: 100%;
}

/* Removes default focus */
input[type="range"]:focus {
  outline: none;
}

/***** Chrome, Safari, Opera and Edge Chromium styles *****/
/* slider track */
input[type="range"]::-webkit-slider-runnable-track {
  background-color: $color-border;
  @include border-radius(2px);
  height: rem(4px);
}

/* slider thumb */
input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  /* Override default look */
  appearance: none;
  margin-top: rem(-6px);
  /* Centers thumb on the track */

  /*custom styles*/
  background-color: $color-main-white;
  height: rem(16px);
  width: rem(16px);
  @include border-radius(50%);
  border: 2px solid $color-text-secondary;
}

/******** Firefox styles ********/

/* slider track */
input[type="range"]::-moz-range-track {
  background-color: $color-border;
  @include border-radius(2px);
  height: rem(4px);
}

/* slider thumb */
input[type="range"]::-moz-range-thumb {
  border: none;
  /*Removes extra border that FF applies*/
  border-radius: 0;
  /*Removes default border-radius that FF applies*/

  /*custom styles*/
  background-color: $color-main-white;
  height: rem(16px);
  width: rem(16px);
  @include border-radius(50%);
  border: 2px solid $color-text-secondary;
}
</style>
