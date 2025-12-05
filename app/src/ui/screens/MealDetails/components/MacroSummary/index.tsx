import { AppText } from '@ui/components/AppText';
import { theme } from '@ui/styles/theme';
import React from 'react';
import { View } from 'react-native';
import { styles } from './styles';

interface IMacroSummaryProps {
  calories: number;
  proteins: number;
  carbohydrates: number;
  fats: number;
  hasImage: boolean;
}

export function MacroSummary({ calories, proteins, carbohydrates, fats, hasImage }: IMacroSummaryProps) {
  const totalMacros = carbohydrates + proteins + fats;
  const carbsPercentage = totalMacros > 0 ? Math.round((carbohydrates / totalMacros) * 100) : 0;
  const proteinsPercentage = totalMacros > 0 ? Math.round((proteins / totalMacros) * 100) : 0;
  const fatsPercentage = totalMacros > 0 ? Math.round((fats / totalMacros) * 100) : 0;

  if (hasImage) {
    // Layout para quando tem imagem (header preto + corpo branco)
    return (
      <View style={styles.containerWithImage}>
        {/* Header preto */}
        <View style={styles.headerWithImage}>
          <AppText color={theme.colors.white} weight="semiBold" size="base">
            Macros Totais
          </AppText>
          <View style={styles.caloriesContainer}>
            <AppText color={theme.colors.white} size="sm">
              Calorias
            </AppText>
            <AppText color={theme.colors.white} weight="semiBold" size="base">
              {calories}kcal
            </AppText>
          </View>
        </View>

        {/* Corpo branco com detalhes */}
        <View style={styles.bodyWithImage}>
          {/* Macros Row */}
          <View style={styles.macrosRow}>
            <View style={styles.macroItem}>
              <AppText color={theme.colors.gray[600]} size="sm">
                Carboidratos
              </AppText>
              <AppText color={theme.colors.support.yellow} weight="semiBold" size="lg">
                {carbohydrates}g ({carbsPercentage}%)
              </AppText>
            </View>

            <View style={styles.macroItem}>
              <AppText color={theme.colors.gray[600]} size="sm">
                Proteínas
              </AppText>
              <AppText color={theme.colors.support.teal} weight="semiBold" size="lg">
                {proteins}g ({proteinsPercentage}%)
              </AppText>
            </View>

            <View style={styles.macroItem}>
              <AppText color={theme.colors.gray[600]} size="sm">
                Gorduras
              </AppText>
              <AppText color={theme.colors.support.orange} weight="semiBold" size="lg">
                {fats}g ({fatsPercentage}%)
              </AppText>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressSegment,
                styles.progressSegmentFirst,
                {
                  backgroundColor: theme.colors.support.yellow,
                  flex: carbsPercentage,
                },
              ]}
            />
            <View
              style={[
                styles.progressSegment,
                {
                  backgroundColor: theme.colors.support.teal,
                  flex: proteinsPercentage,
                },
              ]}
            />
            <View
              style={[
                styles.progressSegment,
                styles.progressSegmentLast,
                {
                  backgroundColor: theme.colors.support.orange,
                  flex: fatsPercentage,
                },
              ]}
            />
          </View>
        </View>
      </View>
    );
  }

  // Layout para quando NÃO tem imagem (fundo branco com detalhes coloridos)
  return (
    <View style={styles.containerNoImage}>
      {/* Macros Row */}
      <View style={styles.macrosRow}>
        <View style={styles.macroItem}>
          <AppText color={theme.colors.gray[600]} size="sm">
            Carboidratos
          </AppText>
          <AppText color={theme.colors.support.yellow} weight="semiBold" size="lg">
            {carbohydrates}g ({carbsPercentage}%)
          </AppText>
        </View>

        <View style={styles.macroItem}>
          <AppText color={theme.colors.gray[600]} size="sm">
            Proteínas
          </AppText>
          <AppText color={theme.colors.support.teal} weight="semiBold" size="lg">
            {proteins}g ({proteinsPercentage}%)
          </AppText>
        </View>

        <View style={styles.macroItem}>
          <AppText color={theme.colors.gray[600]} size="sm">
            Gorduras
          </AppText>
          <AppText color={theme.colors.support.orange} weight="semiBold" size="lg">
            {fats}g ({fatsPercentage}%)
          </AppText>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressSegment,
            styles.progressSegmentFirst,
            {
              backgroundColor: theme.colors.support.yellow,
              flex: carbsPercentage,
            },
          ]}
        />
        <View
          style={[
            styles.progressSegment,
            {
              backgroundColor: theme.colors.support.teal,
              flex: proteinsPercentage,
            },
          ]}
        />
        <View
          style={[
            styles.progressSegment,
            styles.progressSegmentLast,
            {
              backgroundColor: theme.colors.support.orange,
              flex: fatsPercentage,
            },
          ]}
        />
      </View>
    </View>
  );
}

