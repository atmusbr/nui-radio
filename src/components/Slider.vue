<script setup>
import { ref, useTemplateRef, watch } from "vue";
import { useVModel, useMouseInElement, useEventListener } from "@vueuse/core";
import { theme } from "@stores/theme";

const props = defineProps({
  min: { default: 0 },
  max: { default: 100 },
  step: { default: 1 },
  label: {},
  digits: { default: 0 },
  modelValue: {},
  disabled: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue"]);

const scrubber = useTemplateRef("scrubber");
const dragging = ref(false);
const rawValue = ref(0);

useEventListener("mouseup", () => (dragging.value = false));

const model = useVModel(props, "modelValue", emit);
const { elementX, elementWidth } = useMouseInElement(scrubber);

watch([dragging, elementX], () => {
  if (props.disabled) return;
  const ratio = Math.max(0, Math.min(1, elementX.value / elementWidth.value));
  rawValue.value = props.min + ratio * (props.max - props.min);
  const snapped =
    Math.round((rawValue.value - props.min) / props.step) * props.step +
    props.min;
  if (dragging.value)
    model.value = parseFloat(
      Math.max(props.min, Math.min(props.max, snapped)).toFixed(props.digits),
    );
});
</script>

<template>
  <div
    :class="[
      'relative rounded-md bg-from/50 pt-9 pb-4 px-5 transition',
      dragging ? (theme.grayscale ? '!ring-white' : '!ring-main') : '',
    ]"
  >
    <div
      class="absolute top-3 left-0 w-full px-5 flex items-center justify-between text-white/50 text-xs pointer-events-none"
    >
      <label>{{ label }}</label>
      <p>{{ model }}%</p>
    </div>
    <div
      ref="scrubber"
      :class="[
        'relative w-full h-1.5 rounded select-none',
        { 'cursor-pointer': !disabled },
      ]"
      @mousedown="dragging = true"
    >
      <div
        :class="[
          'relative rounded-full h-full w-full',
          theme.grayscale ? 'bg-white/10' : 'bg-main/10',
        ]"
      >
        <div
          :class="[
            'h-full rounded-full',
            theme.grayscale ? 'bg-white' : 'bg-main',
          ]"
          :style="{ width: ((model - min) / (max - min)) * 100 + '%' }"
        ></div>
        <div
          :class="[
            'absolute top-1/2 -translate-y-1/2 -translate-x-1/2 size-4 rounded',
            theme.grayscale ? 'bg-white' : 'bg-main',
          ]"
          :style="{ left: ((model - min) / (max - min)) * 100 + '%' }"
        ></div>
      </div>
    </div>
  </div>
</template>
