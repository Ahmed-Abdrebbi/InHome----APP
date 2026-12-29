import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.warn("[ErrorBoundary]", error?.message);
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.root}>
          <Text style={styles.title}>Oups, une erreur est survenue</Text>
          <Text style={styles.sub}>
            Appuyez ci-dessous pour relancer l'écran.
          </Text>
          <Pressable onPress={this.handleReset} style={styles.btn}>
            <Text style={styles.btnText}>Réessayer</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#09112F",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    color: "#DDE1FF",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  sub: {
    color: "#D6C4AC",
    fontSize: 14,
    marginBottom: 24,
    textAlign: "center",
  },
  btn: {
    height: 48,
    paddingHorizontal: 28,
    borderRadius: 999,
    backgroundColor: "#FFB300",
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { color: "#281900", fontSize: 15, fontWeight: "700" },
});

export default ErrorBoundary;
