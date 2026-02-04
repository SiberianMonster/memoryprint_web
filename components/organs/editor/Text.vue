<script setup lang="ts">
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import ASelect from '~/components/atoms/forms/Select.vue'
import AFontFamilySelect from '~/components/atoms/forms/FontFamilySelect.vue'
import MTextColor from '~/components/molecules/editor/text/Color.vue'
import MTextBorder from '~/components/molecules/editor/text/Border.vue'
import MTextFill from '~/components/molecules/editor/text/BackgroundColor.vue'
import AIconTextBold from '~/components/atoms/icons/TextBold.vue'
import AIconTextItalic from '~/components/atoms/icons/TextItalic.vue'
import AIconTextLeft from '~/components/atoms/icons/TextLeft.vue'
import AIconTextCenter from '~/components/atoms/icons/TextCenter.vue'
import AIconTextRight from '~/components/atoms/icons/TextRight.vue'
import AIconTextWidth from '~/components/atoms/icons/TextWidth.vue'
import { Options } from '~/static/types/base'
import fontsConfig from '~/fonts.config'
import { Text, TextProps } from '~/utils/editor/objects/text.class'
import { defaultFontFamily } from '~/static/types/editor'
import { TextAlign } from '~/static/enums/text-align'
import { useEditorStore } from '~/store/editor'
import { ObjectType } from '~/static/enums/editor'
import { loadFont } from '~/utils/Helpers'

const editorStore = useEditorStore()
const { activeObjects } = storeToRefs(editorStore)

const emit = defineEmits<{
  (e: 'add-text'): void
  (e: 'change', props: object): void
  (e: 'input', props: object): void
}>()

const objectSelected = computed(() => {
  return activeObjects.value.length === 1 && activeObjects.value[0].type === ObjectType.Text
})

const textObject = computed(() => {
  if (objectSelected.value) {
    return <Text>activeObjects.value[0]
  }
})

const fontsOptions = computed(() => {
  return Object.keys(fontsConfig.families).map(fontName => {return {
    value: fontName,
    text: fontName,
  }})
})

const fontSizes = [ 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 42, 50, 60, 72, 96, 128, 144, 196, 288 ]
const fontSizesOptions: Options<number> = fontSizes.map((fontSize) => {
  return {
    value: fontSize,
    text: `${fontSize}`,
  }
})

const selectFontFamily = (family: string) => {
  loadFont(family, (fontName: string) => {
    updateProps({
      fontFamily: fontName,
    })
  })
}

/**
 * Requests to change object props
 */
const updateProps = (props: TextProps) => {
  emit('change', props)
}

/**
 * Requests to preview changing object props
 */
const inputProps = (props: TextProps) => {
  emit('input', props)
}

const addText = () => {
  loadFont(defaultFontFamily, () => {
    emit('add-text')
  })
}

</script>

<template>
  <div class="text">
    <h6 class="p-xl color-main-primary mb-32">
      Текст
    </h6>

    <AButton
      :button-style="ButtonStyle.OutlinePrimary"
      class="text__btn"
      @click="addText"
    >
      Добавить текст
    </AButton>

    <p class="mb-16">
      Стиль текста
    </p>
    <AFontFamilySelect
      :disabled="!objectSelected"
      :options="fontsOptions"
      :selected="textObject?.fontFamily ?? 'Advent Pro'"
      @change="selectFontFamily"
      class="mb-8 text__font-select"
    />

    <div class="flex gap-8 mb-32">
      <ASelect
        :disabled="!objectSelected"
        :options="fontSizesOptions"
        :selected="textObject?.fontSize ?? 16"
        @change="$event => updateProps({ fontSize: $event })"
        class="text__font-size"
      />

      <MTextColor
        :disabled="!objectSelected"
        :color="textObject?.textColor ?? 'rgba(0,0,0,1)'"
        @change="$event => updateProps({ textColor: $event })"
        @input="$event => inputProps({ textColor: $event })"
      />

      <button
        :disabled="!objectSelected"
        class="text__edit-btn"
        :class="{ 'text__edit-btn_active': textObject?.bold }"
        @click="updateProps({ bold: !textObject?.bold })"
      >
        <AIconTextBold />
      </button>
      <button
        :disabled="!objectSelected"
        class="text__edit-btn"
        :class="{ 'text__edit-btn_active': textObject?.italic }"
        @click="updateProps({ italic: !textObject?.italic })"
      >
        <AIconTextItalic />
      </button>
    </div>

    <p class="mb-16">
      Выравнивание текста
    </p>

    <div class="flex gap-8 mb-32">
      <button
        :disabled="!objectSelected"
        class="text__edit-btn text__edit-btn_dark"
        :class="{ 'text__edit-btn_active': textObject?.align === TextAlign.Left }"
        @click="updateProps({ align: TextAlign.Left })"
      >
        <AIconTextLeft />
      </button>
      <button
        :disabled="!objectSelected"
        class="text__edit-btn text__edit-btn_dark"
        :class="{ 'text__edit-btn_active': textObject?.align === TextAlign.Center }"
        @click="updateProps({ align: TextAlign.Center })"
      >
        <AIconTextCenter />
      </button>
      <button
        :disabled="!objectSelected"
        class="text__edit-btn text__edit-btn_dark"
        :class="{ 'text__edit-btn_active': textObject?.align === TextAlign.Right }"
        @click="updateProps({ align: TextAlign.Right })"
      >
        <AIconTextRight />
      </button>
      <button
        :disabled="!objectSelected"
        class="text__edit-btn text__edit-btn_dark"
        :class="{ 'text__edit-btn_active': textObject?.align === TextAlign.Justify }"
        @click="updateProps({ align: TextAlign.Justify })"
      >
        <AIconTextWidth />
      </button>
    </div>

    <p class="mb-16">
      Эффекты текстовой формы
    </p>

    <div class="flex gap-8">
      <MTextFill
        :color="textObject?.backgroundColor ?? 'rgba(0,0,0,1)'"
        :disabled="!objectSelected"
        @change="updateProps({ backgroundColor: $event })"
        @input="inputProps({ backgroundColor: $event })"
      />
      <MTextBorder
        :color="textObject?.borderColor ?? 'rgba(0,0,0,1)'"
        :width="textObject?.borderWidth ?? 0"
        :disabled="!objectSelected"
        @change-color="updateProps({ borderColor: $event })"
        @change-width="updateProps({ borderWidth: $event })"
        @input-color="inputProps({ borderColor: $event })"
        @input-width="inputProps({ borderWidth: $event })"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.text {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: rem(32px) rem(16px);

  &__btn {
    width: 100%;
    max-width: rem(300px);
    margin-bottom: rem(32px);
  }

  &__font-select {
    max-width: rem(300px);
  }

  &__font-size {
    width: rem(77px);
  }

  &__edit-btn {
    width: rem(40px);
    height: rem(40px);
    display: flex;
    align-items: center;
    justify-content: center;
    @include border-radius(5px);
    background-color: $color-background-1;
    transition: color .2s ease-in-out, background-color .2s ease-in-out, border-color .2s ease-in-out;
    color: $color-text-primary;
    border: 1px solid $color-text-secondary;

    @media (any-hover: hover) {
      &:hover {
        border-color: $color-main-primary;
      }
    }

    &_active {
      background-color: $color-text-secondary;

      @media (any-hover: hover) {
        &:hover {
          border-color: $color-text-secondary;
        }
      }
    }

    &_active-text-effects {
      border-color: $color-main-primary;
      color: $color-main-primary;
    }

    &:disabled {
      color: $color-text-secondary;
      cursor: default;
      pointer-events: none;
    }
  }
}
</style>
