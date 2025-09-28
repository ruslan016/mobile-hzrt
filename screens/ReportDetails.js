import {
  Alert,
  I18nManager,
  Image,
  Keyboard,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import { COLORS, ICONS, THEME } from "../contants";
import { useModal } from "../context/ModalContext";
import BouncyCheckbox from "react-native-bouncy-checkbox";
import { useData } from "../context/DataContext";
import PickImageModal from "../components/pickImageModal";
import { useFocusEffect } from "@react-navigation/native";
import ImageViewer from "react-native-image-zoom-viewer";
import i18n from "../lan";
import moment from "moment";

const getDate = (data) => {
  return moment(data).format("DD/MM/YYYY");
};

const AddMoreDetails = ({ comment, setComment }) => {
  const { closeModal, setShowModal } = useModal();
  const [text, setText] = useState(comment);

  const handleSave = () => {
    setComment(text);
    setShowModal(false);
  };
  return (
    <View style={styles.addMoreDetailsContainer}>
      <View style={{ borderBottomWidth: 1, padding: 5, marginBottom: 20 }}>
        <TouchableOpacity
          style={{
            height: 30,
            width: 30,
            padding: 7,
            position: "absolute",
            left: -5,
            top: 5,
            zIndex: 10,
          }}
          onPress={closeModal}
        >
          <Image
            style={{ height: "100%", width: "100%", resizeMode: "contain" }}
            source={ICONS.close}
          />
        </TouchableOpacity>
        <Text
          style={{
            fontSize: 18,
            fontWeight: "bold",
            color: COLORS.darkgray,
            textAlign: "center",
          }}
        >
          {i18n.t("texts.invoiceDetails.comment")}
        </Text>
      </View>
      <TextInput
        multiline
        style={{
          borderWidth: 1,
          padding: 10,
          fontSize: 15,
          textAlign: I18nManager.isRTL ? "right" : "left",
        }}
        value={text}
        onChangeText={setText}
      />
      <TouchableOpacity
        style={{
          backgroundColor: COLORS.primary,
          padding: 10,
          justifyContent: "center",
          alignItems: "center",
          marginTop: 20,
        }}
        onPress={handleSave}
      >
        <Text style={{ fontWeight: "bold" }}>{i18n.t("buttons.submit")}</Text>
      </TouchableOpacity>
    </View>
  );
};

const TripsChange = ({ trip, setTrip }) => {
  const { trips } = useData();
  const { setShowModal } = useModal();
  const handleChange = (tripTitle) => {
    setTrip(tripTitle);
    setShowModal(false);
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        width: "100%",
        backgroundColor: COLORS.white,
        paddingTop: Platform.OS === "android" ? 25 : 0,
      }}
    >
      {trips.length ? (
        <ScrollView>
          {trips.map(({ country_name, purpose }, i) => (
            <TouchableOpacity
              key={i.toString()}
              onPress={() => handleChange(country_name)}
              style={{
                paddingVertical: 10,
                paddingHorizontal: 20,
                flexDirection: "row",
              }}
            >
              <Text
                style={{
                  color:
                    trip === country_name ? COLORS.primary : COLORS.darkgray,
                  fontWeight: trip === country_name ? "bold" : "400",
                }}
              >
                {`${purpose} - ${country_name}`}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <TouchableOpacity
          style={{ flex: 1 }}
          onPress={() => setShowModal(false)}
          activeOpacity={1}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text>{i18n.t("texts.invoiceDetails.nothingToShow")}</Text>
          </View>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

const CurrencyChange = ({ currency, setCurrency }) => {
  const { data } = useData();
  const { setShowModal } = useModal();
  const handleChange = (currencyCode) => {
    setCurrency(currencyCode);
    setShowModal(false);
  };
  return (
    <SafeAreaView
      style={{
        flex: 1,
        width: "100%",
        backgroundColor: COLORS.white,
        paddingTop: Platform.OS === "android" ? 25 : 0,
      }}
    >
      <ScrollView>
        {data.currencies.map(({ currencyCode, name }, i) => (
          <TouchableOpacity
            key={i.toString()}
            onPress={() => handleChange(currencyCode)}
            style={{
              paddingVertical: 10,
              paddingHorizontal: 20,
              flexDirection: "row",
            }}
          >
            <Text
              style={{
                color:
                  currency === currencyCode ? COLORS.primary : COLORS.darkgray,
                fontWeight: currency === currencyCode ? "bold" : "400",
              }}
            >
              {name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const ReportDetails = ({ route, navigation }) => {
  const { img, invoice_id, invoiceText, uri } = route.params;
  const {
    data,
    exchangeRate,
    saveInvoice,
    deleteInvoice,
    getInvoiceDetails,
    setTitle,
    trips,
  } = useData();

  const [date, setDate] = useState(moment(new Date()).startOf("day").toDate());
  const [show, setShow] = useState(false);
  const [showNIS, setShowNIS] = useState(false);
  const [text, setText] = useState(getDate(date));
  const [days, setDays] = useState("");
  const [comment, setComment] = useState(
    data?.currentBusinessId ===
      "e0d190f84fc6d274e891fd8129c599d280b7b2485c7730d5db37cf5357f9b0a2"
      ? "עבודה"
      : ""
  );
  const [amount, setAmount] = useState("");
  const [trip, setTrip] = useState(null);
  const [tripInvoice, setTripInvoice] = useState(false);
  const [currency, setCurrency] = useState("ILS");
  const [guestsNum, setGuestsNum] = useState("");
  const [invoiceDetail, setInvoiceDetail] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [clientName, setClientName] = useState("");
  const [invoiceSubject, setInvoiceSubject] = useState("");
  const [participantsNames, setParticipantsNames] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [status, setStatus] = useState("");
  const [rejectMessage, setRejectMessage] = useState("");
  const [image, setImage] = useState({
    img,
    uri,
  });

  const [loading, setLoading] = useState(false);

  const { setShowModal, setModalContent, setModalType } = useModal();

  useFocusEffect(() => setTitle(`${invoiceText}`));

  const handleChangeCurrency = () => {
    setModalContent(
      <CurrencyChange currency={currency} setCurrency={setCurrency} />
    );
    setShowModal(true);
  };

  const handleChooseTrip = () => {
    setModalContent(<TripsChange trip={trip} setTrip={setTrip} />);
    setShowModal(true);
  };

  const validateData = () => {
    const { need_payment_reason, must_include_invoice_number } = invoiceDetail;

    if (status === "מאושר")
      return {
        status: false,
        reason: i18n.t("error.invoiceApproved"),
      };

    if (!amount)
      return {
        status: false,
        reason: i18n.t("error.invoiceAmount"),
      };

    if (must_include_invoice_number && !invoiceNumber)
      return {
        status: false,
        reason: i18n.t("error.invoiceNumber"),
      };

    if (need_payment_reason && !comment)
      return {
        status: false,
        reason: i18n.t("error.invoiceComment"),
      };

    return {
      status: true,
    };
  };

  const handleSaveInvoice = async () => {
    try {
      if (loading) return;
      console.log("invoiceDetail", invoiceDetail);
      setLoading(true);
      const data = {
        invoice_number: invoiceNumber,
        invoice_date: moment(date).format("YYYY-MM-DD"),
        expense_area_id: invoiceDetail.expense_area_id,
        amount,
        number_of_guests: `${guestsNum}`,
        meeting_subject: invoiceSubject,
        members_names: participantsNames,
        days_count: days,
        client_name: clientName,
        remarks: comment,
        image: image?.img,
        trip_id: trip
          ? trips.find(({ country_name }) => country_name === trip).trip_id
          : null,
        currency_code: currency,
        invoice_id,
        apartment_id: invoice_id,
      };
      const { status, reason } = validateData();

      if (!status) {
        Alert.alert(reason);
        return;
      }
      console.log(data.invoice_date);
      await saveInvoice({
        invoiceDetails: data,
        update: invoice_id ? true : false,
      });
      navigation.popToTop();
      Alert.alert(i18n.t("success.invoiceSuccess"));
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteInvoice = () => {
    Alert.alert(
      i18n.t("texts.invoiceDetails.delete"),
      i18n.t("texts.invoiceDetails.deleteConfirmation"),
      [
        {
          text: i18n.t("buttons.yes"),
          onPress: () =>
            deleteInvoice({ invoiceID: invoice_id }, () => navigation.goBack()),
          style: i18n.t("buttons.cancel"),
        },
        {
          text: i18n.t("buttons.no"),
          onPress: () => {},
          style: i18n.t("buttons.cancel"),
        },
      ],
      {
        cancelable: false,
      }
    );
  };

  const handleImageView = () => {
    setModalContent(
      <>
        <ImageViewer
          style={{
            height: "100%",
            width: "100%",
          }}
          imageUrls={[{ url: image?.uri }]}
          renderIndicator={() => null}
        />
        <TouchableOpacity
          style={{
            position: "absolute",
            top: 25,
            right: 5,
            height: 50,
            width: 50,
            padding: 12,
          }}
          onPress={() => setShowModal(false)}
        >
          <Image
            style={{ height: "100%", width: "100%", tintColor: "red" }}
            source={ICONS.close}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            position: "absolute",
            top: 25,
            left: 15,
            height: 50,
            width: 50,
            padding: 12,
          }}
          onPress={() => handleImageChange()}
        >
          <Image
            style={{ height: "100%", width: "100%", tintColor: COLORS.primary }}
            source={ICONS.edit}
          />
        </TouchableOpacity>
      </>
    );
    setShowModal(true);
  };

  const handleImageChange = () => {
    setModalContent(
      <PickImageModal invoiceText={invoiceText} setImage={setImage} />
    );
    setShowModal(true);
  };

  const onChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShow(false);
    setDate(moment(currentDate).startOf("day").toDate()); // Set time to 00:00:00
    setText(moment(currentDate).startOf("day").format("DD/MM/YYYY")); // Format to DD/MM/YYYY
  };

  const addComment = () => {
    setModalType(1);
    setModalContent(
      <AddMoreDetails comment={comment} setComment={setComment} />
    );
    setShowModal(true);
  };

  useEffect(() => {
    const findExpenseArea = (areas, name) => {
      for (const area of areas) {
        if (area.expense_area_name === name) {
          return area;
        }
        if (area.children && area.children.length > 0) {
          const childMatch = findExpenseArea(area.children, name);
          if (childMatch) {
            return childMatch;
          }
        }
      }
      return null;
    };

    setInvoiceDetail(findExpenseArea(data.expense_areas, invoiceText));
  }, [data.expense_areas, invoiceText]);

  useEffect(() => {
    if (!showNIS) {
      setCurrency("ILS");
    }
    if (!tripInvoice) {
      setCurrency("ILS");
    }
  }, [tripInvoice, showNIS]);

  const showStatus = () => {
    setShowModal(true);
    setModalContent(
      <View style={styles.showInfo}>
        <View style={{ borderBottomWidth: 1, padding: 5, marginBottom: 20 }}>
          <TouchableOpacity
            style={{
              height: 30,
              width: 30,
              padding: 7,
              position: "absolute",
              left: -5,
              top: 5,
              zIndex: 10,
            }}
            onPress={() => setShowModal(false)}
          >
            <Image
              style={{ height: "100%", width: "100%", resizeMode: "contain" }}
              source={ICONS.close}
            />
          </TouchableOpacity>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: COLORS.darkgray,
              textAlign: "center",
            }}
          >
            {i18n.t("texts.invoiceDetails.status")}
          </Text>
        </View>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            alignContent: "center",
          }}
        >
          <Image
            style={[
              styles.icon,
              {
                marginRight: 0,
                marginRight: 10,
              },
            ]}
            source={ICONS.status}
          />
          <Text>{`${status}`}</Text>
        </View>
        {rejectReason && (
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignContent: "center",
            }}
          >
            <Image
              style={[styles.icon, { marginRight: 0, marginLeft: 10 }]}
              source={ICONS.error}
            />
            <Text>{`${i18n.t(
              "texts.invoiceDetails.rejectReason"
            )} - ${rejectReason}`}</Text>
          </View>
        )}
        {rejectMessage && (
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignContent: "center",
            }}
          >
            <Image
              style={[styles.icon, { marginRight: 0, marginLeft: 10 }]}
              source={ICONS.errorMessage}
            />
            <Text>{`${i18n.t(
              "texts.invoiceDetails.rejectMessage"
            )} - ${rejectMessage}`}</Text>
          </View>
        )}
      </View>
    );
  };

  useEffect(() => {
    if (invoice_id) {
      getInvoiceDetails(invoice_id).then((data) => {
        const {
          invoice_number,
          invoice_date,
          amount,
          number_of_guests,
          client_name,
          remarks,
          trip_id,
          currency_code,
          status,
          reject_reason,
          reject_reason_text,
          image,
          is_trip,
          invoice_statuses,
          invoice_reject_reasons,
          invoice_members_names,
          invoice_meeting_subject,
        } = data;
        setRejectReason(invoice_reject_reasons[reject_reason]);
        setStatus(invoice_statuses[status]);
        setRejectMessage(reject_reason_text);
        setText(moment(invoice_date).format("DD/MM/YYYY"));
        setDate(moment(invoice_date).startOf("day").toDate());
        setInvoiceNumber(invoice_number);
        setAmount(amount);
        setImage({
          uri: image,
        });
        if (currency_code !== "ILS") {
          setTripInvoice(true);
          setShowNIS(true);
          setCurrency(currency_code);
        }

        setParticipantsNames(invoice_members_names);
        setInvoiceSubject(invoice_meeting_subject);
        setTripInvoice(is_trip);
        setGuestsNum(number_of_guests);
        setClientName(client_name);
        setTrip(trips.find((trip) => trip.trip_id === trip_id)?.country_name);
        setComment(remarks);
      });
    }
  }, [route]);

  return (
    <TouchableWithoutFeedback
      onPress={() => {
        Keyboard.dismiss();
        setShow(false);
      }}
    >
      <View className="flex-1 bg-white">
        <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
          <View className="flex-1 px-4" onStartShouldSetResponder={() => true}>
            {invoice_id && (
              <View style={styles.rowData}>
                <TouchableOpacity
                  style={[styles.iconButton, { justifyContent: "flex-start" }]}
                  onPress={showStatus}
                >
                  <Image
                    style={[styles.icon, { marginRight: 0, marginRight: 10 }]}
                    source={ICONS.info}
                  />
                  <Text>{i18n.t("texts.invoiceDetails.status")}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.iconButton, { justifyContent: "flex-end" }]}
                  onPress={handleDeleteInvoice}
                >
                  <Image
                    style={[styles.icon, { marginRight: 0, marginLeft: 10 }]}
                    source={ICONS.remove}
                  />
                </TouchableOpacity>
              </View>
            )}
            <View style={styles.rowData}>
              <BouncyCheckbox
                size={15}
                fillColor={COLORS.primary}
                unfillColor="#FFFFFF"
                text={i18n.t("texts.invoiceDetails.tripInvoice")}
                iconStyle={{
                  borderColor: COLORS.primary,
                  padding: 0,
                  margin: 0,
                  borderRadius: 2,
                }}
                textStyle={{
                  textDecorationLine: "none",
                  fontWeight: "bold",
                  fontSize: 12,
                  marginRight: 10,
                }}
                style={[
                  styles.rowDataText,
                  {
                    flexDirection: "row",
                    height: "100%",
                    paddingVertical: 15,
                    marginLeft: 0,
                    marginRight: 20,
                  },
                ]}
                innerIconStyle={{ borderWidth: 2, borderRadius: 2 }}
                isChecked={tripInvoice}
                disableBuiltInState
                onPress={() => setTripInvoice((prev) => !prev)}
              />
              {tripInvoice && (
                <TouchableOpacity
                  onPress={handleChooseTrip}
                  style={[styles.iconButton, styles.textInput]}
                >
                  <Text
                    style={{
                      flex: 1,
                      padding: 5,
                      textAlign: "right",
                    }}
                  >
                    {trip}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.rowData}>
              <Text style={styles.rowDataText}>
                {i18n.t("texts.invoiceDetails.invoiceDate")}
              </Text>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => setShow(true)}
              >
                {/* {Platform.OS === "android" && <Text>{text}</Text>} */}
                <Text>{text}</Text>
                <Image style={styles.icon} source={ICONS.calendar} />
              </TouchableOpacity>
            </View>
            {show && (
              <DateTimePicker
                testID="dateTimePicker"
                value={date}
                mode={"date"}
                display={Platform.OS === "ios" ? "inline" : "default"}
                onChange={onChange}
                // minimumDate={new Date()}
                style={{
                  flex: 1,
                  backgroundColor: "white",
                  position: "absolute",
                  backgroundColor: "white",
                  zIndex: 9999,
                  left: 5,
                  top: 100,
                }}
              />
            )}

            {invoiceDetail?.show_days_count && (
              <View style={styles.rowData}>
                <Text style={styles.rowDataText}>
                  {i18n.t("texts.invoiceDetails.invoiceDays")}
                </Text>
                <TextInput
                  keyboardType="number-pad"
                  style={[styles.iconButton, styles.textInput]}
                  onChangeText={(text) => setDays(parseInt(text))}
                  value={`${isNaN(days) ? 0 : days}`}
                />
              </View>
            )}
            <View style={styles.rowData}>
              <Text style={styles.rowDataText}>
                {i18n.t("texts.invoiceDetails.invoiceAmount")}
              </Text>
              <TextInput
                keyboardType="numeric"
                style={[
                  styles.iconButton,
                  styles.textInput,
                  { flex: tripInvoice ? 1 : 1.5 },
                ]}
                value={amount}
                onChangeText={setAmount}
              />
              {tripInvoice && (
                <Text
                  style={{
                    flex: 0.5,
                    fontSize: 10,
                    fontWeight: "bold",
                    textAlign: "right",
                  }}
                >
                  {isNaN(parseFloat(amount).toFixed(2))
                    ? "0.00"
                    : parseFloat(
                        showNIS ? amount : amount / exchangeRate[currency]
                      ).toFixed(2)}{" "}
                  NIS
                </Text>
              )}
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <Text
                style={[
                  styles.note,
                  {
                    marginTop: tripInvoice ? 0 : -7,
                    marginBottom: tripInvoice ? 0 : 10,
                  },
                ]}
              >
                {i18n.t("texts.invoiceDetails.invoiceNumberNote")}
              </Text>
              {tripInvoice && (
                <BouncyCheckbox
                  size={15}
                  fillColor={COLORS.primary}
                  unfillColor="#FFFFFF"
                  text="הסכום בשקלים"
                  iconStyle={{
                    borderColor: COLORS.primary,
                    padding: 0,
                    margin: 0,
                    borderRadius: 2,
                  }}
                  textStyle={{
                    textDecorationLine: "none",
                    fontWeight: "bold",
                    fontSize: 12,
                    marginRight: 0,
                    marginLeft: -10,
                  }}
                  style={{
                    flexDirection: "row",
                    height: "100%",
                    paddingVertical: 15,
                    flex: 1,
                    justifyContent: "flex-end",
                  }}
                  innerIconStyle={{ borderWidth: 2, borderRadius: 2 }}
                  isChecked={showNIS}
                  disableBuiltInState
                  onPress={() => setShowNIS((prev) => !prev)}
                />
              )}
            </View>
            {tripInvoice && !showNIS && (
              <View style={styles.rowData}>
                <Text style={styles.rowDataText}>
                  {i18n.t("texts.invoiceDetails.invoiceCurrency")}
                </Text>
                <TouchableOpacity
                  onPress={handleChangeCurrency}
                  style={[styles.iconButton, styles.textInput]}
                >
                  <Text
                    style={{
                      flex: 1,
                      padding: 5,
                      textAlign: "right",
                    }}
                  >
                    {
                      data.currencies.find(
                        ({ currencyCode }) => currencyCode === currency
                      )?.name
                    }
                  </Text>
                </TouchableOpacity>
              </View>
            )}
            {invoiceDetail?.show_client_name && (
              <View style={styles.rowData}>
                <Text style={styles.rowDataText}>
                  {i18n.t("texts.invoiceDetails.invoiceClient")}
                </Text>
                <TextInput
                  style={[styles.iconButton, styles.textInput]}
                  onChangeText={setClientName}
                  value={clientName}
                />
              </View>
            )}
            {invoiceDetail?.show_meeting_subject && (
              <View style={styles.rowData}>
                <Text style={styles.rowDataText}>
                  {i18n.t("texts.invoiceDetails.invoiceSubject")}
                </Text>
                <TextInput
                  style={[styles.iconButton, styles.textInput]}
                  onChangeText={setInvoiceSubject}
                  value={invoiceSubject}
                />
              </View>
            )}
            {invoiceDetail?.show_number_of_guests && (
              <>
                <View style={styles.rowData}>
                  <Text style={styles.rowDataText}>
                    {i18n.t("texts.invoiceDetails.invoiceGuestNumbers")}
                  </Text>
                  <View style={styles.iconButton}>
                    <TouchableOpacity
                      onPress={() =>
                        setGuestsNum((prev) =>
                          isNaN(parseInt(prev))
                            ? 0
                            : parseInt(prev) === 0
                            ? 0
                            : parseInt(prev) - 1
                        )
                      }
                      style={styles.plusMinusButton}
                    >
                      <Text style={styles.plusMinusButtonText}>-</Text>
                    </TouchableOpacity>
                    <TextInput
                      keyboardType="number-pad"
                      value={`${
                        isNaN(parseInt(guestsNum)) ? 0 : parseInt(guestsNum)
                      }`}
                      style={[
                        styles.textInput,
                        { flex: 1, textAlign: "center" },
                      ]}
                      onChangeText={setGuestsNum}
                    />
                    <TouchableOpacity
                      onPress={() =>
                        setGuestsNum((prev) =>
                          isNaN(parseInt(prev)) ? 1 : parseInt(prev) + 1
                        )
                      }
                      style={styles.plusMinusButton}
                    >
                      <Text style={styles.plusMinusButtonText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <Text
                  style={[styles.note, { marginTop: -15, marginBottom: 10 }]}
                >
                  {i18n.t("texts.invoiceDetails.invoiceDaysNote")}
                </Text>
              </>
            )}
            {invoiceDetail?.show_members_names && (
              <View style={styles.rowData}>
                <Text style={styles.rowDataText}>
                  {i18n.t("texts.invoiceDetails.invoiceParticipants")}
                </Text>
                <TextInput
                  multiline
                  style={[styles.iconButton, styles.textInput]}
                  onChangeText={setParticipantsNames}
                  value={participantsNames}
                  numberOfLines={4}
                />
              </View>
            )}
            <View style={styles.rowData}>
              <Text style={styles.rowDataText}>
                {i18n.t("texts.invoiceDetails.invoiceNumber")}
              </Text>
              <TextInput
                keyboardType="numeric"
                style={[styles.iconButton, styles.textInput]}
                onChangeText={setInvoiceNumber}
                value={invoiceNumber}
              />
            </View>
            <View style={styles.rowData}>
              <TouchableOpacity
                style={[styles.iconButton, { justifyContent: "flex-start" }]}
                onPress={addComment}
              >
                <Image
                  style={[styles.icon, { marginLeft: 0, marginRight: 10 }]}
                  source={ICONS.message}
                />
                <Text>{i18n.t("texts.invoiceDetails.invoiceComment")}</Text>
              </TouchableOpacity>
            </View>
            <View style={{ flexDirection: "row" }}>
              <TouchableOpacity
                style={{ borderWidth: 1, borderRadius: 5, marginRight: 5 }}
                onPress={handleImageView}
              >
                <Image
                  style={{
                    height: 150,
                    width: 150,
                    borderRadius: 5,
                  }}
                  source={{ uri: image?.uri }}
                />
              </TouchableOpacity>
              {comment && (
                <TouchableOpacity
                  onPress={addComment}
                  style={styles.commentSection}
                >
                  <View>
                    <Text>{comment}</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>
            <View
              style={{
                flex: 1,
                justifyContent: "flex-start",
                marginBottom: 30,
              }}
            >
              <TouchableOpacity
                style={{
                  backgroundColor: COLORS.primary,
                  padding: 10,
                  justifyContent: "center",
                  alignItems: "center",
                  marginTop: 20,
                  borderRadius: 5,
                }}
                onPress={handleSaveInvoice}
                // onPress={() => console.log(loading)}
                disabled={loading}
              >
                <Text style={{ fontWeight: "bold" }}>
                  {i18n.t("buttons.submit")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default ReportDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
  },
  rowData: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    marginVertical: 10,
  },
  iconButton: {
    flex: 1.5,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  icon: {
    height: 30,
    width: 30,
    resizeMode: "contain",
    marginLeft: 10,
  },
  rowDataText: {
    fontSize: 14,
    fontWeight: "500",
    marginRight: 20,
    flex: 1,
    textAlign: "left",
  },
  textInput: {
    padding: 5,
    borderWidth: 1,
    borderRadius: 3,
    paddingHorizontal: 10,
    textAlign: I18nManager.isRTL ? "right" : "left",
  },
  note: {
    fontSize: 10,
    fontWeight: "bold",
    color: COLORS.darkgray,
    textAlign: "left",
  },
  plusMinusButton: {
    height: 35,
    width: 35,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    margin: 5,
    borderRadius: 20,
  },
  plusMinusButtonText: {
    fontSize: 18,
    color: COLORS.darkgray,
    fontWeight: "bold",
  },
  coverImage: {
    height: "50%",
    width: "100%",
    resizeMode: "contain",
    position: "absolute",
    bottom: 0,
    left: 20,
    zIndex: -1,
  },
  addMoreDetailsContainer: {
    backgroundColor: COLORS.white,
    minHeight: "20%",
    width: "80%",
    padding: 20,
  },
  commentSection: {
    flex: 1,
    borderWidth: 1,
    padding: 5,
    flexDirection: "row",
  },
  showInfo: {
    backgroundColor: COLORS.white,
    padding: 20,
    minHeight: 200,
    width: 300,
  },
});
