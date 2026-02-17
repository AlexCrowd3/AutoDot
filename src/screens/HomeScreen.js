import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Modal
} from "react-native";
import MapWebView from "../components/widgets/MapWebView";
import { supabase } from "../lib/supabase";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from '@react-native-async-storage/async-storage';

import BottomSheet from "../components/widgets/BottomSheet";
import PlaceBottomCard from "../components/widgets/PlaceBottomCard";
import PlaceListItem from "../components/widgets/PlaceListItem";

import ProfileIcon from "../components/icons/ProfileIcon";
import SearchIcon from "../components/icons/SearchIcon";
import BookmarkIcon from "../components/icons/BookmarkIcon";
import CloseIcon from "../components/icons/CloseIcon";
import Colors from "../styles/Colors";
import Typography from "../styles/Typography";

const INITIAL_REGION = {
  latitude: 59.9311,
  longitude: 30.3609,
  latitudeDelta: 0.06,
  longitudeDelta: 0.06,
};

export default function HomeScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const [places, setPlaces] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [listModalVisible, setListModalVisible] = useState(false);
  const [bookmarksModalVisible, setBookmarksModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [filteredPlaces, setFilteredPlaces] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);

  const categories = [
    { id: "all", name: "Все" },
    { id: "1", name: "Автомойки" },
    { id: "2", name: "Шиномонтаж" },
    { id: "3", name: "СТО" },
  ];

  useEffect(() => {
    loadPlaces();
    loadBookmarks();

    // Запускаем обновление рейтинга каждые 3 секунды
    const interval = setInterval(() => {
      updateAllRatings();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    filterPlaces();
  }, [selectedCategory, places]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadBookmarks();
      updateAllRatings();
    });
    return unsubscribe;
  }, [navigation]);

  async function loadPlaces() {
    try {
      const { data } = await supabase.from("places").select("*");
      const formattedData = data?.map(place => ({
        ...place,
        rating: place.rating ? parseFloat(place.rating) : 0
      })) || [];
      setPlaces(formattedData);
      setFilteredPlaces(formattedData);
    } catch (error) {
      console.error('Ошибка загрузки мест:', error);
    }
  }

  const updateAllRatings = async () => {
    try {
      const { data } = await supabase.from("places").select("id, rating");
      if (data) {
        setPlaces(prevPlaces =>
          prevPlaces.map(place => {
            const updated = data.find(p => p.id === place.id);
            return updated ? { ...place, rating: parseFloat(updated.rating) || 0 } : place;
          })
        );
      }
    } catch (error) {
      console.error('Ошибка обновления рейтингов:', error);
    }
  };

  const loadBookmarks = async () => {
    try {
      const json = await AsyncStorage.getItem('bookmarks');
      setBookmarks(json ? JSON.parse(json) : []);
    } catch (error) {
      console.error('Ошибка загрузки закладок:', error);
    }
  };

  const filterPlaces = () => {
    if (selectedCategory === "all") {
      setFilteredPlaces(places);
    } else {
      setFilteredPlaces(places.filter(p => p.category_id === parseInt(selectedCategory)));
    }
  };

  const openListModal = () => {
    setListModalVisible(true);
    updateAllRatings();
  };

  const closeListModal = () => {
    setListModalVisible(false);
  };

  const openBookmarksModal = () => {
    loadBookmarks();
    setBookmarksModalVisible(true);
    updateAllRatings();
  };

  const closeBookmarksModal = () => {
    setBookmarksModalVisible(false);
  };

  const handlePlaceSelect = (place) => {
    setSelectedPlace(place);
    setListModalVisible(false);
    setBookmarksModalVisible(false);
  };

  const handleRemoveBookmark = async (placeId) => {
    try {
      const updatedBookmarks = bookmarks.filter(item => item.id !== placeId);
      await AsyncStorage.setItem('bookmarks', JSON.stringify(updatedBookmarks));
      setBookmarks(updatedBookmarks);
    } catch (error) {
      console.error('Ошибка удаления закладки:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <MapWebView
        places={places}
        onSelectPlace={(place) => setSelectedPlace(place)}
      />

      {/* Кнопки сверху */}
      <View style={[styles.topPanelContent, { top: insets.top + 20, right: 20 }]}>
        <TouchableOpacity
          style={styles.topButtons}
          onPress={() => navigation.navigate("Profile")}
        >
          <ProfileIcon />
        </TouchableOpacity>
        <TouchableOpacity style={styles.topButtons} onPress={openListModal}>
          <SearchIcon />
        </TouchableOpacity>
        <TouchableOpacity style={styles.topButtons} onPress={openBookmarksModal}>
          <BookmarkIcon />
        </TouchableOpacity>
      </View>

      {/* Модалка поиска */}
      <Modal
        animationType="slide"
        transparent={false}
        visible={listModalVisible}
        onRequestClose={closeListModal}
        style={{paddingTop: insets.top}}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Поиск</Text>
            <TouchableOpacity onPress={closeListModal} style={styles.modalCloseButton}>
              <CloseIcon color={Colors.grey[80]} />
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesContainer}
            contentContainerStyle={styles.categoriesContent}
          >
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryChip,
                  selectedCategory === cat.id && styles.categoryChipActive
                ]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={[
                  styles.categoryChipText,
                  selectedCategory === cat.id && styles.categoryChipTextActive
                ]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <ScrollView style={styles.listContainer}>
            {filteredPlaces.length > 0 ? (
              filteredPlaces.map((place) => (
                <PlaceListItem
                  key={place.id}
                  place={place}
                  onPress={() => handlePlaceSelect(place)}
                />
              ))
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Ничего не найдено</Text>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Модалка закладок */}
      <Modal
        animationType="slide"
        transparent={false}
        visible={bookmarksModalVisible}
        onRequestClose={closeBookmarksModal}
        style={{paddingTop: insets.top}}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Закладки</Text>
            <TouchableOpacity onPress={closeBookmarksModal} style={styles.modalCloseButton}>
              <CloseIcon color={Colors.grey[80]} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.listContainer}>
            {bookmarks.length > 0 ? (
              bookmarks.map((place) => (
                <View key={place.id} style={styles.bookmarkItem}>
                  <PlaceListItem
                    place={place}
                    onPress={() => handlePlaceSelect(place)}
                  />
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => handleRemoveBookmark(place.id)}
                  >
                    <CloseIcon color={Colors.grey[80]} size={12} />
                  </TouchableOpacity>
                </View>
              ))
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Нет сохраненных мест</Text>
                <TouchableOpacity
                  style={styles.findButton}
                  onPress={() => {
                    closeBookmarksModal();
                    openListModal();
                  }}
                >
                  <Text style={styles.findButtonText}>Найти места</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>

      <BottomSheet>
        <PlaceBottomCard
          place={selectedPlace}
          onClose={() => setSelectedPlace(null)}
          onBookmarkChange={loadBookmarks}
        />
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background
  },
  map: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  markerOuter: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 5,
    borderColor: "#FF3B30",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
  },
  markerInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FF3B30",
  },
  topPanelContent: {
    position: 'absolute',
    gap: 10,
  },
  topButtons: {
    backgroundColor: Colors.white[80],
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  modalTitle: {
    ...Typography.title,
    fontSize: 24,
    color: Colors.grey[80],
  },
  modalCloseButton: {
    padding: 8,
  },
  categoriesContainer: {
    maxHeight: 60,
  },
  categoriesContent: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.grey[10],
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
  },
  categoryChipText: {
    ...Typography.caption_primary,
    color: Colors.grey[70],
  },
  categoryChipTextActive: {
    color: Colors.white[100],
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    ...Typography.body,
    color: Colors.textTertiary,
    marginBottom: 20,
  },
  findButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  findButtonText: {
    ...Typography.button,
    color: Colors.white[100],
    fontSize: 16,
  },
  bookmarkItem: {
    position: 'relative',
  },
  removeButton: {
    position: 'absolute',
    right: 0,
    top: 5,
    borderRadius: 20,
    backgroundColor: Colors.grey[10],
    padding: 5,
  },
});